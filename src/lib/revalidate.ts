import { revalidatePath } from 'next/cache'
import type { CollectionConfig, GlobalConfig } from 'payload'

/** Refresh the public site after staff change something. Outside Next (scripts) this does nothing. */
const refresh = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    /* not running inside Next */
  }
}
const live = (d?: { _status?: string | null } | null) => !!d && d._status !== 'draft'

export const refreshHooks: CollectionConfig['hooks'] = {
  afterChange: [({ doc, previousDoc }) => void ((live(doc) || live(previousDoc)) && refresh())],
  afterDelete: [() => refresh()],
}
export const refreshGlobal: GlobalConfig['hooks'] = { afterChange: [() => refresh()] }
