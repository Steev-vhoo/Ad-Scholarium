import { notFound } from 'next/navigation'

/** Sends every unknown address to the site's own "missing page" screen. */
export default function Page() {
  notFound()
}
