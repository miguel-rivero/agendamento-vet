-- =====================================================================
-- VetAgenda — schema.sql
-- Plataforma de Agendamento de Consultas Veterinárias
--
-- Como usar: Supabase → SQL Editor → New query → colar tudo → Run.
-- Rode UMA vez, em um projeto novo (o script cria, não recria).
--
-- Ordem do arquivo:
--   1. Tabelas e índices
--   2. Funções auxiliares (is_admin, vet_atendeu_meu_pet, horarios_ocupados)
--   3. Triggers (perfil no cadastro, proteção da consulta)
--   4. RLS + policies (quem pode ver/gravar cada linha)
--   5. GRANTs (o que a API pode tentar fazer em cada tabela)
--   6. Promoção do primeiro admin (comentado)
--
-- Lembrete: esconder um botão no React NÃO protege o dado.
-- Quem protege é este arquivo (RLS + GRANT + constraints + triggers).
-- =====================================================================


-- =====================================================================
-- 1. TABELAS
-- =====================================================================

-- ---------------------------------------------------------------------
-- perfis: uma linha por conta. Criada automaticamente pelo trigger
-- handle_new_user (seção 3) quando alguém se cadastra.
-- ---------------------------------------------------------------------
create table public.perfis (
  id_perfil  bigint generated always as identity primary key,
  -- liga ao usuário do Supabase Auth; se a conta for apagada, o perfil vai junto
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  nome       text not null check (char_length(trim(nome)) > 0),
  -- todo cadastro nasce 'usuario'; só o SQL Editor promove a 'admin'
  perfil     text not null default 'usuario' check (perfil in ('admin', 'usuario')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- pets: cada pet pertence a um tutor (perfis 1:N pets)
-- ---------------------------------------------------------------------
create table public.pets (
  id_pet          bigint generated always as identity primary key,
  -- default auth.uid(): o banco preenche com o id de quem está logado
  user_id         uuid not null default auth.uid()
                  references public.perfis (user_id) on delete cascade,
  nome            text not null check (char_length(trim(nome)) > 0),
  especie         text not null
                  check (especie in ('cachorro', 'gato', 'ave', 'roedor', 'outro')),
  raca            text,
  -- data de nascimento é opcional, mas não pode estar no futuro
  data_nascimento date check (data_nascimento <= current_date),
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- veterinarios: cadastro mantido pelo admin (não têm login)
-- ---------------------------------------------------------------------
create table public.veterinarios (
  id_veterinario bigint generated always as identity primary key,
  nome           text not null check (char_length(trim(nome)) > 0),
  crmv           text not null unique,              -- RN18: CRMV não se repete
  especialidade  text not null check (char_length(trim(especialidade)) > 0),
  -- em vez de excluir quem já tem consultas, o admin desativa (RN14)
  ativo          boolean not null default true,
  created_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- consultas: liga um pet a um veterinário (pets 1:N, veterinarios 1:N)
-- ---------------------------------------------------------------------
create table public.consultas (
  id_consulta    bigint generated always as identity primary key,
  -- restrict: não deixa excluir pet/veterinário que tenha consultas (RN05, RN14)
  id_pet         bigint not null references public.pets (id_pet) on delete restrict,
  id_veterinario bigint not null references public.veterinarios (id_veterinario) on delete restrict,
  data_consulta  date not null,
  -- RN08: horários de 30 em 30 minutos, das 08:00 às 17:30
  horario        time not null check (
                   horario between '08:00' and '17:30'
                   and extract(minute from horario) in (0, 30)
                   and extract(second from horario) = 0
                 ),
  motivo         text not null check (char_length(trim(motivo)) > 0),
  -- RN10: toda consulta nasce 'agendada'
  status         text not null default 'agendada'
                 check (status in ('agendada', 'realizada', 'cancelada')),
  created_at     timestamptz not null default now()
);

-- RN09: não pode haver duas consultas ATIVAS no mesmo veterinário, data e horário.
-- Índice único "parcial": só considera linhas que não estão canceladas,
-- então cancelar uma consulta libera o horário.
create unique index consultas_sem_conflito
  on public.consultas (id_veterinario, data_consulta, horario)
  where status <> 'cancelada';

-- ---------------------------------------------------------------------
-- prontuarios: no máximo um por consulta (consultas 1:0..1 prontuarios)
-- ---------------------------------------------------------------------
create table public.prontuarios (
  id_prontuario bigint generated always as identity primary key,
  -- unique garante no máximo um prontuário por consulta (RN16)
  id_consulta   bigint not null unique
                references public.consultas (id_consulta) on delete cascade,
  diagnostico   text not null check (char_length(trim(diagnostico)) > 0),
  observacao    text,
  tratamento    text,
  created_at    timestamptz not null default now()
);

-- Índices nas chaves estrangeiras mais consultadas pelas policies (desempenho)
create index pets_user_id_idx      on public.pets (user_id);
create index consultas_id_pet_idx  on public.consultas (id_pet);


-- =====================================================================
-- 2. FUNÇÕES AUXILIARES
-- =====================================================================

-- ---------------------------------------------------------------------
-- is_admin(): diz se quem está logado é admin.
--
-- security definer = roda com as permissões do DONO da função, e não de
-- quem chamou. Assim ela consegue ler a tabela perfis sem passar pelo RLS
-- de perfis. Sem isso, a policy de perfis chamaria is_admin(), que leria
-- perfis, que chamaria a policy de novo... recursão infinita.
--
-- set search_path = '' é uma proteção recomendada para funções security
-- definer: obriga a escrever public.perfis (nome completo).
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.perfis
    where user_id = auth.uid()
      and perfil = 'admin'
  );
$$;

-- ---------------------------------------------------------------------
-- vet_atendeu_meu_pet(veterinário): diz se esse veterinário já tem
-- consulta com algum pet de quem está logado.
--
-- Por que é uma função? A policy de veterinarios precisa olhar consultas,
-- e a policy de agendar em consultas precisa olhar veterinarios. Se uma
-- policy consultar a outra tabela diretamente, o Postgres entra em ciclo
-- (consultas → veterinarios → consultas) e responde:
--   "infinite recursion detected in policy for relation consultas".
-- Com security definer, a leitura de consultas e pets aqui dentro NÃO
-- passa pelo RLS, então o ciclo é quebrado. A segurança continua, porque
-- a função filtra por auth.uid() e só devolve true/false.
-- ---------------------------------------------------------------------
create or replace function public.vet_atendeu_meu_pet(p_id_veterinario bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.consultas c
    join public.pets p on p.id_pet = c.id_pet
    where c.id_veterinario = p_id_veterinario
      and p.user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------
-- horarios_ocupados(veterinário, data): devolve SÓ os horários já
-- ocupados, para a tela de agendamento desabilitá-los.
--
-- Por que precisa? O tutor não enxerga consultas de outros tutores (RLS),
-- então sozinho ele não saberia quais horários estão livres. Esta função
-- (security definer) devolve apenas os horários, sem pet, tutor ou motivo:
-- nenhum dado pessoal vaza.
-- ---------------------------------------------------------------------
create or replace function public.horarios_ocupados(p_id_veterinario bigint, p_data date)
returns setof time
language sql
stable
security definer
set search_path = ''
as $$
  select horario
  from public.consultas
  where id_veterinario = p_id_veterinario
    and data_consulta = p_data
    and status <> 'cancelada'
  order by horario;
$$;


-- =====================================================================
-- 3. TRIGGERS
-- =====================================================================

-- ---------------------------------------------------------------------
-- handle_new_user: quando o Supabase Auth cria um usuário (cadastro),
-- este trigger cria a linha em perfis, sempre como 'usuario' (RN01).
--
-- O nome vem do cadastro no React:
--   supabase.auth.signUp({ email, password, options: { data: { nome } } })
-- Se não vier nome, usa a parte do e-mail antes do @.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (user_id, nome)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- proteger_consulta: a RLS decide QUAIS LINHAS alguém pode alterar, mas
-- não QUAIS COLUNAS. Este trigger completa a regra RN11:
--   - admin: pode alterar a consulta (ex.: marcar 'realizada');
--   - tutor: só pode mudar status de 'agendada' para 'cancelada',
--            sem mexer em pet, veterinário, data, horário ou motivo.
--
-- auth.uid() é nulo quando o comando vem do SQL Editor (dono do banco).
-- Liberamos esse caso para você conseguir corrigir dados manualmente.
-- Pela API isso não abre brecha: visitante sem login (anon) não tem
-- GRANT de update em consultas (seção 5).
-- ---------------------------------------------------------------------
create or replace function public.proteger_consulta()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  -- "is distinct from" compara tratando nulos corretamente
  if old.status <> 'agendada'
     or new.status <> 'cancelada'
     or (new.id_pet, new.id_veterinario, new.data_consulta, new.horario, new.motivo)
        is distinct from
        (old.id_pet, old.id_veterinario, old.data_consulta, old.horario, old.motivo)
  then
    raise exception 'Você só pode cancelar uma consulta que está agendada.';
  end if;

  return new;
end;
$$;

create trigger trg_proteger_consulta
  before update on public.consultas
  for each row execute function public.proteger_consulta();


-- =====================================================================
-- 4. RLS (Row Level Security) + POLICIES
--
-- Com RLS ligado, a regra é "tudo negado". Cada policy LIBERA algo:
--   using      → quais linhas existentes a pessoa enxerga/altera/apaga
--   with check → como a linha precisa ficar depois de inserir/alterar
-- "to authenticated" = vale só para quem está logado.
-- =====================================================================

alter table public.perfis       enable row level security;
alter table public.pets         enable row level security;
alter table public.veterinarios enable row level security;
alter table public.consultas    enable row level security;
alter table public.prontuarios  enable row level security;

-- ---------------------------------------------------------------------
-- perfis: cada um vê o seu; admin vê todos (para mostrar nome do tutor).
-- Sem policy de insert/update/delete: ninguém altera o próprio perfil
-- pela API (RN03). O insert é feito pelo trigger security definer.
-- ---------------------------------------------------------------------
create policy "perfis_select_proprio_ou_admin"
  on public.perfis for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- pets: tutor faz CRUD só dos próprios (RN04); admin só lê.
-- ---------------------------------------------------------------------
create policy "pets_select_proprio_ou_admin"
  on public.pets for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "pets_insert_proprio"
  on public.pets for insert to authenticated
  with check (user_id = auth.uid());

create policy "pets_update_proprio"
  on public.pets for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());   -- impede "dar" o pet para outra conta

create policy "pets_delete_proprio"
  on public.pets for delete to authenticated
  using (user_id = auth.uid());        -- e a FK restrict barra se tiver consultas

-- ---------------------------------------------------------------------
-- veterinarios: tutor vê os ativos e também os que já atenderam seus
-- pets (para o histórico continuar mostrando o nome, mesmo se o
-- veterinário for desativado depois). Admin faz tudo.
-- A checagem do histórico usa a função vet_atendeu_meu_pet (seção 2)
-- em vez de consultar a tabela consultas aqui, para evitar recursão.
-- ---------------------------------------------------------------------
create policy "veterinarios_select"
  on public.veterinarios for select to authenticated
  using (
    ativo
    or public.is_admin()
    or public.vet_atendeu_meu_pet(id_veterinario)
  );

create policy "veterinarios_insert_admin"
  on public.veterinarios for insert to authenticated
  with check (public.is_admin());

create policy "veterinarios_update_admin"
  on public.veterinarios for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "veterinarios_delete_admin"
  on public.veterinarios for delete to authenticated
  using (public.is_admin());           -- FK restrict barra se tiver consultas

-- ---------------------------------------------------------------------
-- consultas
-- ---------------------------------------------------------------------
-- Ver: admin vê todas; tutor vê as dos próprios pets.
create policy "consultas_select_dono_ou_admin"
  on public.consultas for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.pets p
      where p.id_pet = consultas.id_pet
        and p.user_id = auth.uid()
    )
  );

-- Agendar (RN06, RN07, RN10): pet próprio, veterinário ativo,
-- data a partir de hoje (no fuso de Brasília) e status inicial 'agendada'.
-- O servidor do Supabase usa UTC; sem o fuso, depois das 21h o "hoje"
-- do banco já seria amanhã.
create policy "consultas_insert_tutor"
  on public.consultas for insert to authenticated
  with check (
    status = 'agendada'
    and data_consulta >= (now() at time zone 'America/Sao_Paulo')::date
    and exists (
      select 1 from public.pets p
      where p.id_pet = consultas.id_pet
        and p.user_id = auth.uid()
    )
    and exists (
      select 1 from public.veterinarios v
      where v.id_veterinario = consultas.id_veterinario
        and v.ativo
    )
  );

-- Alterar: admin ou dono do pet. O QUE o tutor pode mudar (só cancelar)
-- é garantido pelo trigger proteger_consulta (seção 3).
create policy "consultas_update_dono_ou_admin"
  on public.consultas for update to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.pets p
      where p.id_pet = consultas.id_pet
        and p.user_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.pets p
      where p.id_pet = consultas.id_pet
        and p.user_id = auth.uid()
    )
  );

-- Sem policy de delete: consulta não se apaga, se cancela (RN13).

-- ---------------------------------------------------------------------
-- prontuarios: admin grava; tutor só lê os dos próprios pets (RN15, RN17).
-- ---------------------------------------------------------------------
create policy "prontuarios_select_dono_ou_admin"
  on public.prontuarios for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.consultas c
      join public.pets p on p.id_pet = c.id_pet
      where c.id_consulta = prontuarios.id_consulta
        and p.user_id = auth.uid()
    )
  );

-- Só em consulta já 'realizada'
create policy "prontuarios_insert_admin"
  on public.prontuarios for insert to authenticated
  with check (
    public.is_admin()
    and exists (
      select 1 from public.consultas c
      where c.id_consulta = prontuarios.id_consulta
        and c.status = 'realizada'
    )
  );

create policy "prontuarios_update_admin"
  on public.prontuarios for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "prontuarios_delete_admin"
  on public.prontuarios for delete to authenticated
  using (public.is_admin());


-- =====================================================================
-- 5. GRANTs
--
-- São duas "portas" que precisam estar abertas ao mesmo tempo:
--   GRANT → a API (papel authenticated) pode TENTAR select/insert/... na tabela?
--   RLS   → em QUAIS LINHAS essa tentativa funciona?
-- Sem GRANT, a API responde "permission denied" mesmo com policy.
--
-- Papéis do Supabase:
--   anon          → visitante sem login (chave publishable, sem sessão)
--   authenticated → usuário logado
-- Primeiro tiramos tudo, depois damos só o necessário (menor privilégio).
-- =====================================================================

grant usage on schema public to anon, authenticated;

revoke all on public.perfis, public.pets, public.veterinarios,
              public.consultas, public.prontuarios
  from anon, authenticated;

-- Visitante sem login: nada. Todas as telas com dados exigem login.

-- Usuário logado (as policies acima decidem as linhas):
grant select                         on public.perfis       to authenticated;
grant select, insert, update, delete on public.pets         to authenticated;
grant select, insert, update, delete on public.veterinarios to authenticated;
grant select, insert, update         on public.consultas    to authenticated;  -- sem delete
grant select, insert, update, delete on public.prontuarios  to authenticated;

-- Sequências das colunas identity (para o insert gerar o próximo id)
grant usage, select on all sequences in schema public to authenticated;

-- Funções: por padrão o Postgres deixa qualquer um executar.
-- Liberamos só para quem está logado.
revoke execute on function public.is_admin()                      from public, anon;
revoke execute on function public.vet_atendeu_meu_pet(bigint)      from public, anon;
revoke execute on function public.horarios_ocupados(bigint, date)  from public, anon;
grant  execute on function public.is_admin()                      to authenticated;
grant  execute on function public.vet_atendeu_meu_pet(bigint)      to authenticated;
grant  execute on function public.horarios_ocupados(bigint, date)  to authenticated;

-- Funções de trigger não devem ser chamadas pela API (o trigger roda mesmo assim)
revoke execute on function public.handle_new_user()   from public, anon, authenticated;
revoke execute on function public.proteger_consulta() from public, anon, authenticated;


-- =====================================================================
-- 6. PRIMEIRO ADMIN (RN02)
--
-- Passo a passo:
--   1) Cadastre-se normalmente pela aplicação (você nasce 'usuario').
--   2) Troque o e-mail abaixo pelo seu, tire o "--" e rode só esta linha.
-- O SQL Editor roda como dono do banco e ignora o RLS, por isso funciona
-- aqui e não funciona pela API.
-- =====================================================================

-- update public.perfis
--   set perfil = 'admin'
--   where user_id = (select id from auth.users where email = 'SEU-EMAIL-AQUI');
