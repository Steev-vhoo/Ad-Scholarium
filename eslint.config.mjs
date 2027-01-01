import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'

const config = [
  ...next,
  ...ts,
  { ignores: ['.next/', 'next-env.d.ts', 'src/payload-types.ts', 'src/migrations/', 'src/app/(payload)/'] },
]
export default config
