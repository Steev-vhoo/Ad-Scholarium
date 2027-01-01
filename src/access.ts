import type { Access, CollectionConfig, FieldAccess, GlobalConfig, PayloadRequest } from 'payload'
import { totpAccess } from 'payload-totp'

export type Role = 'admin' | 'editorial' | 'community' | 'events'
type MaybeUser = PayloadRequest['user'] | null | undefined

/** Website Administrators can do everything; others need one of the listed roles. */
export const hasRole = (user: MaybeUser, ...roles: Role[]) => {
  const mine = ((user as { roles?: Role[] } | null | undefined)?.roles ?? []) as Role[]
  return mine.includes('admin') || roles.some((r) => mine.includes(r))
}
export const only =
  (...roles: Role[]): Access =>
  ({ req }) =>
    hasRole(req.user, ...roles)
export const fieldOnly =
  (...roles: Role[]): FieldAccess =>
  ({ req }) =>
    hasRole(req.user, ...roles)

/**
 * Visitors see published documents only. Staff with the right role see drafts too,
 * once they have passed two-step login.
 */
const publishedOrStaff =
  (...roles: Role[]): Access =>
  async (args) => {
    if (args.req.user && (await totpAccess(only(...roles))(args)) === true) return true
    return { _status: { equals: 'published' } }
  }

const openRead = { totp: { disableAccessWrapper: { read: true } } }
const hideFrom =
  (...roles: Role[]) =>
  ({ user }: { user: unknown }) =>
    !hasRole(user as MaybeUser, ...roles)

/** Public content with drafts, editable by the given roles. */
export const publicContent = (...roles: Role[]) =>
  ({
    access: {
      read: publishedOrStaff(...roles),
      readVersions: only(...roles),
      create: only(...roles),
      update: only(...roles),
      delete: only(...roles),
    },
    custom: openRead,
    versions: { drafts: true, maxPerDoc: 20 },
  }) satisfies Partial<CollectionConfig>

/** Private records. Visitors never reach these through the API; forms write on the server. */
export const privateRecords = (...roles: Role[]) =>
  ({
    read: only(...roles),
    create: () => false,
    update: only(...roles),
    delete: only(...roles),
  }) satisfies CollectionConfig['access']

export const publicGlobal = (...roles: Role[]) =>
  ({
    access: { read: () => true, update: only(...roles) },
    custom: openRead,
  }) satisfies Partial<GlobalConfig>

export { hideFrom, openRead }
