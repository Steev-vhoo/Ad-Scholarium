'use client'
import Link from 'next/link'
import Script from 'next/script'
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { contact, join, submitWork, subscribe } from '@/lib/actions'
import { CATEGORIES, describeLimit, measure, type Limit } from '@/lib/categories'
import { NEWSLETTER_WORDING, type FormState } from '@/lib/forms'
import { CHARLEY } from './nav'

const Ctx = createContext<{ errors: Record<string, string>; id: string }>({ errors: {}, id: '' })
const useField = (name: string) => {
  const { errors, id } = useContext(Ctx)
  return { id: `${id}-${name}`, err: errors[name] }
}
type Common = { name: string; label: string; hint?: ReactNode }
const aria = (id: string, hint: unknown, err?: string) => ({ id, 'aria-invalid': err ? true : undefined, 'aria-describedby': [hint && `${id}-h`, err && `${id}-e`].filter(Boolean).join(' ') || undefined, className: err ? 'bad' : undefined })
const Wrap = ({ id, label, hint, err, children }: { id: string; label: string; hint?: ReactNode; err?: string; children: ReactNode }) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    {children}
    {hint && <span className="hint" id={`${id}-h`}>{hint}</span>}
    {err && <span className="err" id={`${id}-e`}>{err}</span>}
  </div>
)
const Input = ({ label, hint, ...p }: Common & ComponentProps<'input'>) => {
  const { id, err } = useField(p.name)
  return <Wrap {...{ id, label, hint, err }}><input {...p} {...aria(id, hint, err)} /></Wrap>
}
const Area = ({ label, hint, ...p }: Common & ComponentProps<'textarea'>) => {
  const { id, err } = useField(p.name)
  return <Wrap {...{ id, label, hint, err }}><textarea rows={7} {...p} {...aria(id, hint, err)} /></Wrap>
}
const Select = ({ label, hint, options, ...p }: Common & { options: readonly { value: string; label: string }[] } & ComponentProps<'select'>) => {
  const { id, err } = useField(p.name)
  return <Wrap {...{ id, label, hint, err }}><select {...p} {...aria(id, hint, err)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Wrap>
}
const Check = ({ name, children }: { name: string; children: ReactNode }) => {
  const { id, err } = useField(name)
  return (
    <div>
      <label className="check"><input type="checkbox" name={name} {...aria(id, false, err)} /><span>{children}</span></label>
      {err && <span className="err" id={`${id}-e`}>{err}</span>}
    </div>
  )
}
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
type Turnstile = { render: (el: HTMLElement, o: object) => string; reset: (id: string) => void; remove: (id: string) => void }
function SpamCheck({ state }: { state: FormState | null }) {
  const box = useRef<HTMLDivElement>(null)
  const widget = useRef<string>(undefined)
  const api = () => (window as unknown as { turnstile?: Turnstile }).turnstile
  const draw = () => {
    if (box.current && !widget.current && api()) widget.current = api()!.render(box.current, { sitekey: SITE_KEY, size: 'flexible' })
  }
  useEffect(() => () => void (widget.current && api()?.remove(widget.current)), [])
  // A token works once, so get a fresh one after each try.
  useEffect(() => void (state && widget.current && api()?.reset(widget.current)), [state])
  if (!SITE_KEY) return null
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={draw} /><div ref={box} /></>
}

function Form({ action, button, done, children }: { action: (s: FormState, f: FormData) => Promise<FormState>; button: string; done: ReactNode; children: ReactNode }) {
  const [state, run, busy] = useActionState<FormState | null, FormData>((s, f) => action(s ?? { ok: false }, f), null)
  const id = useId()
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => void (state && top.current?.focus()), [state])
  if (state?.ok) return <div ref={top} tabIndex={-1} role="status" className="stack">{done}</div>
  return (
    <Ctx value={{ errors: state?.errors ?? {}, id }}>
      {/* Submitting by hand keeps what people typed if something needs fixing. */}
      <form className="f" noValidate action={run} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => run(f)) }}>
        {state?.message && <div ref={top} tabIndex={-1} role="alert" className="note">{state.message}</div>}
        {children}
        <div className="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <SpamCheck state={state} />
        <div><button className="btn" disabled={busy}>{busy ? 'Sending…' : button}</button></div>
      </form>
    </Ctx>
  )
}
const Privacy = () => <Link href="/privacy" target="_blank">Privacy Notice</Link>

export const JoinForm = () => (
  <Form action={join} button="Join Ad Scholarium" done={<><h2>Welcome, Scholarian</h2><p>We have your details. The team will send your WhatsApp group invitation privately.</p><Link className="more" href="/reading-room">See the Reading Room</Link></>}>
    <Input name="name" label="Full name" autoComplete="name" required />
    <Input name="email" label="Email address" type="email" autoComplete="email" required />
    <Input name="whatsapp" label="WhatsApp number" type="tel" autoComplete="tel" required hint="We use this to send your private group invitation." />
    <Check name="adult">I am 18 or older. (Required)</Check>
    <Check name="privacy">I have read the <Privacy /> and agree to my details being used to manage my membership. (Required)</Check>
  </Form>
)
export const NewsForm = () => (
  <Form action={subscribe} button="Subscribe" done={<><h3>Check your inbox</h3><p>Confirm your email address to start receiving The Scholarium Dispatch.</p></>}>
    <Input name="email" label="Email address" type="email" autoComplete="email" required />
    <Check name="consent">{NEWSLETTER_WORDING}</Check>
    <p className="small">This is separate from becoming a Scholarian. Joining the community does not subscribe you. See our <Privacy />.</p>
  </Form>
)
export const ContactForm = ({ topic }: { topic?: string }) => (
  <Form action={contact} button="Send message" done={<><h2>Message sent</h2><p>Thank you. We have your message and will reply by email.</p></>}>
    <Select name="topic" label="What is it about?" defaultValue={topic} options={[{ value: 'general', label: 'General enquiry' }, { value: 'partnership', label: 'Sponsorship or partnership' }, { value: 'media', label: 'Media enquiry' }]} />
    <Input name="name" label="Full name" autoComplete="name" required />
    <Input name="email" label="Email address" type="email" autoComplete="email" required />
    <Area name="message" label="Message" required maxLength={5000} />
    <p className="small">We use your details only to answer your message. See our <Privacy />.</p>
  </Form>
)
export function SubmitForm({ prompt, limits, files }: { prompt: number; limits: Limit[]; files: boolean }) {
  const [cat, setCat] = useState<string>(CATEGORIES[0].value)
  const [text, setText] = useState('')
  const limit = limits.find((l) => l.category === cat)
  const counted = limit && limit.unit !== 'none' ? limit.unit : 'words'
  const n = measure(text, counted)
  return (
    <Form action={submitWork} button="Submit my work" done={<><h2>Your work has arrived</h2><p>The editorial team will read it and email you when a decision is made.</p><Link className="more" href={CHARLEY}>Back to Charley</Link></>}>
      <input type="hidden" name="prompt" value={prompt} />
      <fieldset>
        <legend>About you</legend>
        <Input name="name" label="Full name" autoComplete="name" required />
        <Input name="penName" label="Name to publish under" hint="Leave blank to use your full name." />
        <Input name="email" label="Email address" type="email" autoComplete="email" required hint="We email you when your work arrives and when a decision is made." />
      </fieldset>
      <fieldset>
        <legend>Your work</legend>
        <Input name="title" label="Title of work" required />
        <Select name="category" label="Category" options={CATEGORIES} value={cat} onChange={(e) => setCat(e.target.value)} hint={describeLimit(limit)} />
        <Area name="text" label="Type or paste your work" rows={14} value={text} onChange={(e) => setText(e.target.value)} hint={text ? `${n} ${n === 1 ? counted.slice(0, -1) : counted}` : files && 'Or upload a file below.'} />
        {files && <Input name="file" label="Or upload a Word or PDF file" type="file" accept=".pdf,.doc,.docx" hint="Up to 3.5 MB." />}
      </fieldset>
      <fieldset>
        <legend>Declarations</legend>
        <Check name="adult">I am 18 or older. (Required)</Check>
        <Check name="original">This is my own original work, and I have followed the <Link href={`${CHARLEY}/guidelines`} target="_blank">guidance on originality and AI tools</Link>. (Required)</Check>
        <Check name="publish">I give Ad Scholarium non-exclusive permission to publish this work if it is accepted. I keep the copyright. (Required)</Check>
        <Check name="terms">I have read and agree to the <Link href="/submission-terms" target="_blank">Submission Terms</Link> and the <Privacy />. (Required)</Check>
        <Check name="feedback">Optional: I would like editorial feedback, if the team has capacity.</Check>
      </fieldset>
    </Form>
  )
}
