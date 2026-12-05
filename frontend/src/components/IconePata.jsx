// Ícone de pata em SVG (decorativo, por isso aria-hidden)
export default function IconePata({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <ellipse cx="6" cy="9" rx="2.2" ry="2.8" />
      <ellipse cx="10" cy="5.5" rx="2.2" ry="2.8" />
      <ellipse cx="14.5" cy="5.5" rx="2.2" ry="2.8" />
      <ellipse cx="18.5" cy="9" rx="2.2" ry="2.8" />
      <path d="M12.2 11c-3 0-6.2 4.3-6.2 7 0 1.8 1.4 2.8 3 2.8 1.3 0 2-.7 3.2-.7s1.9.7 3.2.7c1.6 0 3-1 3-2.8 0-2.7-3.2-7-6.2-7z" />
    </svg>
  )
}
