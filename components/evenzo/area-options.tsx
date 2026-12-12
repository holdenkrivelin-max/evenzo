import { BOROUGHS, NEIGHBORHOODS } from '@/lib/catalog'

/** Every NYC neighborhood grouped by borough (Kips Bay, our home neighborhood, first), usable inside any <select>. */
export function AreaOptions({ exclude, wholeBoroughs = false }: { exclude?: string | null; wholeBoroughs?: boolean }) {
  return (
    <>
      {wholeBoroughs && (
        <optgroup label="Whole borough / county">
          {BOROUGHS.map((b) => (
            <option key={b.id} value={'b:' + b.id}>All {b.name}</option>
          ))}
        </optgroup>
      )}
      {BOROUGHS.map((b) => (
        <optgroup key={b.id} label={b.name}>
          {NEIGHBORHOODS.filter((n) => n.borough === b.id && n.id !== exclude).map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </optgroup>
      ))}
    </>
  )
}
