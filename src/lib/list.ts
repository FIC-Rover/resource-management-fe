export const PAGE_SIZE = 8

export function matches(query: string, ...values: string[]) {
  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
  return normalize(values.join(' ')).includes(normalize(query.trim()))
}
