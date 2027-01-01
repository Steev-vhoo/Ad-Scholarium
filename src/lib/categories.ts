export const CATEGORIES = [
  { value: 'poetry', label: 'Poetry' },
  { value: 'prose', label: 'Prose / short fiction' },
  { value: 'drama', label: 'Drama' },
  { value: 'essay', label: 'Articles / essays' },
  { value: 'opinion', label: 'Opinion' },
  { value: 'experimental', label: 'Experimental writing' },
] as const
export type Category = (typeof CATEGORIES)[number]['value']
export type Limit = { category: string; unit: string; min?: number | null; max?: number | null }

export const DEFAULT_LIMITS: Limit[] = [
  { category: 'poetry', unit: 'lines', max: 40 },
  { category: 'prose', unit: 'words', min: 100, max: 500 },
  { category: 'drama', unit: 'words', min: 100, max: 500 },
  { category: 'essay', unit: 'words', min: 200, max: 600 },
  { category: 'opinion', unit: 'words', min: 150, max: 500 },
  { category: 'experimental', unit: 'none' },
]
export const categoryLabel = (v?: string | null) => CATEGORIES.find((c) => c.value === v)?.label ?? ''

export function describeLimit(l?: Limit) {
  if (!l || l.unit === 'none' || (!l.min && !l.max)) return 'Length is at editorial discretion.'
  if (l.min && l.max) return `${l.min} to ${l.max} ${l.unit}.`
  return l.max ? `Up to ${l.max} ${l.unit}.` : `At least ${l.min} ${l.unit}.`
}
/** Blank lines between stanzas are not counted. */
export const measure = (text: string, unit: string) =>
  unit === 'lines' ? text.split(/\r?\n/).filter((l) => l.trim()).length : text.trim().split(/\s+/).filter(Boolean).length

export function checkLength(text: string, l?: Limit): string | null {
  if (!l || l.unit === 'none') return null
  const n = measure(text, l.unit)
  if ((l.max && n > l.max) || (l.min && n < l.min))
    return `Your work has ${n} ${n === 1 ? l.unit.replace(/s$/, '') : l.unit}. The limit for this category is: ${describeLimit(l).toLowerCase()}`
  return null
}
