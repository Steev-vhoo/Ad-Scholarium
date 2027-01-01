'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="top on-burgundy"><div><h1>Something went wrong</h1><p className="lead">This page did not load properly.</p><button className="btn yellow" onClick={reset}>Try again</button></div></div>
  )
}
