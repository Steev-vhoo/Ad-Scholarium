import { currentPrompt, date } from '@/lib/data'
import { CHARLEY } from './nav'
import { Band, Btn, Hold } from './ui'

export async function CurrentPrompt() {
  const p = await currentPrompt()
  return (
    <Band id="prompt" tight>
      {p ? (
        <div className="on-burgundy stack" style={{ padding: 'clamp(28px,5vw,64px)', gap: 20 }}>
          <p>Current Prompt, open {date(p.opensAt)} to {date(p.closesAt)}</p>
          <h2 style={{ fontSize: 'clamp(30px,4.4vw,58px)' }}>{p.title}</h2>
          <p className="lead pre">{p.prompt}</p>
          {p.theme && <p>Theme: {p.theme}</p>}
          {p.instructions && <p className="pre">{p.instructions}</p>}
          <Btn href={`${CHARLEY}/submit`} kind="yellow">Write to this prompt</Btn>
        </div>
      ) : <Hold>There is no open prompt at the moment. The next one will appear here.</Hold>}
    </Band>
  )
}
