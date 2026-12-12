const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  building: 'M4 21V3h12v18 M16 9h4v12 M2 21h20 M8 7h4 M8 11h4 M8 15h4 M8 21v-2h4v2',
  folder: 'M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z',
  plus: 'M12 5v14 M5 12h14',
  key: 'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M11 11v10 M11 17h4 M11 21h3',
  search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  arrow: 'M5 12h14 M12 5l7 7-7 7',
  chevron: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12 M6 18 18 6',
  edit: 'm16 3 5 5-12 12H4v-5z M13 6l5 5',
  trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  refresh: 'M20 7v5h-5 M4 17v-5h5 M6 6a8 8 0 0 1 13 3 M18 18a8 8 0 0 1-13-3',
  check: 'M5 12l4 4L19 6',
  alert: 'M12 8v5 M12 17h.01 M10 3 1 19a1 1 0 0 0 1 2h20a1 1 0 0 0 1-2L14 3a2 2 0 0 0-4 0',
  leaf: 'M20 3C9 2 3 7 5 14s13 7 15-11z M4 21 15 10',
  mail: 'M3 5h18v14H3z m0 1 9 7 9-7',
} as const
export type IconName = keyof typeof paths

export function Icon({ name, size = 20, className = '' }: {
  name: IconName
  size?: number
  className?: string
}) {
  return <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d={paths[name]} />
  </svg>
}
