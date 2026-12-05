# Direção Visual do VetAgenda

## Ideia
**Uma clínica de bairro bem cuidada, não um hospital nem um app de banco.** O verde-musgo transmite cuidado e confiança clínica, o terracota traz o calor de quem convive com animais, e o fundo creme lembra papel de ficha. O resultado é calmo, legível e acolhedor, sem cara de template.

| Tela | Modo | Prioridade |
|---|---|---|
| Início | Convencer | Chamada clara, dois botões e "Como funciona" ao lado |
| Pets, consultas, admin | Operar | Escanear rápido, ações previsíveis, estados sempre visíveis |
| Detalhe e prontuário | Ler | Ficha organizada, texto com boa medida de linha |

## Cores (tokens em `frontend/src/index.css`, bloco `@theme`)
| Token | Valor | Uso |
|---|---|---|
| `creme` | `#fbf8f3` | Fundo da página |
| `areia` | `#e6ddcf` | Divisórias e contornos decorativos (cartões, listas) |
| `borda-campo` | `#8c8478` | Contorno de campos de formulário e horários. Tem 3,7:1 no branco, exigido para controles (WCAG 1.4.11). |
| `tinta` | `#1f2a2e` | Texto principal |
| `tinta-suave` | `#4f5d61` | Texto secundário e placeholders (6,6:1 no branco) |
| `musgo-700` / `800` | `#2f5d50` / `#24483e` | Botão principal, títulos e item ativo do menu |
| `musgo-50` / `100` | `#f1f6f4` / `#dfece7` | Fundos suaves, seleção de texto e selo "Ativo/Realizada" |
| `terracota-600` / `700` | `#b5532f` / `#96432a` | Anel de foco, links de texto, ícone da marca e selo "admin" |

Regras:
- O verde é a cor da **ação**: só um botão primário por área.
- O terracota é **acento**: nunca é fundo de botão nem de grandes áreas.
- Vermelho (`red-700`) só para erro e ação destrutiva.
- Status sempre com **texto e cor** juntos (`StatusBadge`): agendada em azul, realizada em verde, cancelada e inativo em cinza.

## Tipografia
- **Títulos:** Literata 600, hospedada em `frontend/public/fonts` (sem depender de serviço externo), com `font-display: swap`. Tracking de -0.02em no título da página inicial, e quebra equilibrada (`text-wrap: balance`) em `h1` e `h2`.
- **Texto e interface:** fonte do sistema (`system-ui`), rápida e familiar em cada aparelho.
- **Números de agenda** (datas e horários): `tabular-nums`, para os dígitos alinharem em coluna.
- Escala: título da página inicial `4xl → 5xl → 3.5rem`, título de página `3xl`, seção `xl–2xl`, texto `base`, apoio `sm`.

## Forma e espaço
- Cartões e listas: `rounded-xl` (12px) e borda `areia`, **sem sombra**. A elevação é declarada uma vez só.
- Única sombra do sistema: o diálogo de confirmação, que de fato flutua sobre a página.
- Controles: `rounded-lg` (8px). Pílulas só nos selos de status.
- Conteúdo centralizado em `max-w-5xl`. Formulários em `max-w-xl` / `2xl`, para a linha de leitura não ficar longa demais.

## Componentes e estados
- Toda tela com dados tem **Carregando** (`Carregando`), **Erro** com "Tentar novamente" (`EstadoErro`), **Vazio** com a próxima ação (`EstadoVazio`) e **Sucesso** (`Mensagem` verde).
- Ações destrutivas passam por `DialogoConfirmacao` (`<dialog>` nativo). O foco começa no botão seguro.
- Listas: um cartão por item no celular e uma linha com as ações à direita a partir de `sm`.
- Horários: rádios de verdade estilizados como pílulas (`SeletorHorario`), navegáveis pelas setas do teclado.

## Acessibilidade (piso mínimo)
- Foco visível em tudo: contorno terracota de 3px com afastamento de 2px.
- Todo campo tem `label`. Erros ficam ligados ao campo por `aria-describedby` e `aria-invalid`.
- Contrastes: texto ≥ 4,5:1 e contorno de campo ≥ 3:1.
- Link "Pular para o conteúdo" no topo, menu do celular com `aria-expanded` e `aria-current` no item ativo.
- O spinner fica mais lento quando o sistema pede menos movimento (`motion-reduce`).
- Partes desenhadas pelo navegador seguem a paleta: seleção de texto, cursor de digitação (`caret-color`), checkbox e rádio (`accent-color`) e barra de rolagem.

## Evitar
- Rótulo pequeno em maiúsculas acima dos títulos.
- Sombras decorativas, texto em degradê e efeito de vidro.
- Emoji no lugar de ícone: o único ícone é a pata, em SVG próprio.
- Promessas que o produto não faz (ex.: "grátis").
