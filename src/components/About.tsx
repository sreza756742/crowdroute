import { ArrowLeft } from 'lucide-react';
import type { Meta } from '../lib/schemas';
import { relativeUpdated } from '../lib/time';

export function About({ meta, onBack }: { meta: Meta; onBack: () => void }) {
  const sources = Object.entries(meta.source_counts);
  return <div className="page detail-page about-page">
    <header className="detail-nav"><button className="icon-button" onClick={onBack} aria-label="Back"><ArrowLeft /></button><span>About</span><div /></header>
    <main className="detail-main">
      <p className="kicker">Built for the shift ahead</p>
      <h1>One quick read on Auckland’s event traffic.</h1>
      <section><h2>What this shows</h2><p>Public concerts, festivals, live shows, sport and racing over the coming week. Events are sourced from structured listings and linked back to their publisher.</p></section>
      <section><h2>How “busy” is rated</h2><p>Each event is weighted by its expected crowd and type. Days with several large events, or with finishes clustered close together, are rated busier. The finish-time chart shows when crowds are likely to leave venues.</p></section>
      <section><h2>Use estimates as a guide</h2><p>Finish times, crowd bands and “expected busy” ratings help with planning. They do not guarantee passenger demand, earnings or surge pricing. This service is not affiliated with any ride platform.</p></section>
      <section><h2>Privacy</h2><p>No account, cookies or tracking. This site does not collect or store personal information.</p></section>
      <section><h2>Data status</h2>
        <p>Last updated {relativeUpdated(meta.last_successful_run_at)}.</p>
        {sources.length > 0 ? <ul className="source-list">{sources.map(([name, count]) => <li key={name}><span>{name}</span><strong>{count}</strong></li>)}</ul> : <p>No sources are currently configured.</p>}
      </section>
      <a className="button secondary" href="mailto:?subject=Auckland%20Driver%20Events%20feedback">Send feedback</a>
    </main>
  </div>;
}
