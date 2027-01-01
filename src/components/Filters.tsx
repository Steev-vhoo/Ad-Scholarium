type Sel = { name: string; label: string; value: string; any: string; options: (readonly [string, string])[] }
export const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? ''

/** A plain GET form, so searches work without JavaScript and can be shared as links. */
export const Filters = ({ q, label, selects }: { q: string; label: string; selects: Sel[] }) => (
  <form className="filters" role="search">
    <div className="field"><label htmlFor="q">{label}</label><input id="q" name="q" type="search" defaultValue={q} /></div>
    {selects.map((s) => (
      <div className="field" key={s.name}>
        <label htmlFor={s.name}>{s.label}</label>
        <select id={s.name} name={s.name} defaultValue={s.value}><option value="">{s.any}</option>{s.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>
    ))}
    <button className="btn line">Search</button>
  </form>
)
