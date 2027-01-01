# Ad Scholarium

The public website and its admin area, in one Next.js app. Content lives in Payload CMS on Postgres.

## Run it locally

You need Node 22 or 24 and Postgres.

    cp .env.example .env     # fill in the three required values
    npm install
    npm run migrate
    npm run seed             # adds only the hidden draft of the flagship event
    npm run dev

Open `/admin` to create the first account. It always becomes a Website Administrator. Everyone must set up two-step login.
Use a different database for `npm run dev` and for a migrated copy: dev mode changes tables directly.

## Where things are

| Path | What |
| --- | --- |
| `src/app/(site)` | Public pages and the stylesheet |
| `src/components` | Header, homepage opening, page sections, forms |
| `src/lib/actions.ts` | What happens when a form is sent |
| `src/collections`, `src/globals.ts` | Content types and the submission workflow |
| `src/access.ts` | Who can see and change what |

After changing a content type: `npx payload generate:types && npx payload migrate:create`.

## Checks

    npm run typecheck && npm run lint
    createdb ads_test && npm test

`npm test` builds first, because pages saved by an earlier run would confuse it. The tests wipe the database in `TEST_DATABASE_URL`, whose name must contain "test". Set `CHROMIUM_PATH` to use an installed browser.

## Staff roles

| Role | Can manage |
| --- | --- |
| Website Administrator | Everything, including accounts and settings |
| Editorial | Reading Room, Dispatch, prompts, submissions, gallery |
| Community | Members, spotlights, enquiries, community pages |
| Events | Events |

## Launch checklist

1. Create the hosting, database, photo storage (a public Vercel Blob store), a private S3-compatible bucket for submitted files, Brevo and Turnstile accounts. Turn on two-step login for each.
2. Add the environment variables. `vercel.json` sets the build command, which also creates and updates the database tables.
3. Open `/admin` and create the administrator account **immediately after the first deploy**: the first person to open it gets that role.
4. In Brevo, verify the sending domain and create the double opt-in template.
5. In Site Settings, add the private inboxes, public email addresses and social links.
6. Add the approved copy: story, vision, mission, values, benefits, FAQs, impact text.
7. Have the two drafts in `docs/` reviewed, then paste the approved versions into Legal Pages.
8. Publish "Charley, We're Still Becoming" only once its details are approved.
9. Send one real entry through each form and check the emails arrive.
10. Turn on daily database backups and restore one as a test.
