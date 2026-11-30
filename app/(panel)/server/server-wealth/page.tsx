"use client";

import ServerDataPage from "@/components/server-data-page";
import { isServerWealth } from "@/lib/server-data";
import type { WealthEntry } from "@/lib/server-data";

function WealthRanking({ title, entries, currency }: { title: string; entries: WealthEntry[]; currency: "gold" | "dalant" }) {
  return <section className="account-change-card server-data-card" aria-label={`${title} ranking`}>
    <div className="server-section-heading"><div><h2>{title} ranking</h2><p>Top active characters by {title.toLowerCase()}.</p></div></div>
    {entries.length === 0 ? <p>No active characters found.</p> :
      <div className="server-table-scroll"><table className="server-table">
        <thead><tr><th scope="col">Rank</th><th scope="col">Character</th><th scope="col">{title}</th></tr></thead>
        <tbody>{entries.map((entry) => <tr key={entry.serial}>
          <td>{entry.rank}</td><td>{entry.name}</td><td>{entry[currency].toLocaleString()}</td>
        </tr>)}</tbody>
      </table></div>}
  </section>;
}

export default function ServerWealthPage() {
  return <ServerDataPage title="Server Wealth" description="Compare character rankings and total currency held by active characters."
    resource="wealth" validate={isServerWealth}>
    {(data) => <>
      <section className="account-change-card server-data-card" aria-labelledby="wealth-totals-title">
        <div className="server-section-heading"><div><h2 id="wealth-totals-title">Server totals</h2>
          <p>Totals include all active characters, not just the ranked entries.</p></div></div>
        <div className="server-metrics server-wealth-metrics">
          <div className="server-metric"><span>Gold</span><strong>{data.totals.gold.toLocaleString()}</strong></div>
          <div className="server-metric"><span>Dalant</span><strong>{data.totals.dalant.toLocaleString()}</strong></div>
        </div>
      </section>
      <div className="server-rankings">
        <WealthRanking title="Gold" currency="gold" entries={data.gold} />
        <WealthRanking title="Dalant" currency="dalant" entries={data.dalant} />
      </div>
    </>}
  </ServerDataPage>;
}
