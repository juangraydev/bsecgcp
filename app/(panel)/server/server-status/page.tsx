"use client";

import ServerDataPage from "@/components/server-data-page";
import { isServerStatus } from "@/lib/server-data";

export default function ServerStatusPage() {
  return <ServerDataPage title="Server Status" description="The latest recorded player counts and race breakdown."
    resource="status" validate={isServerStatus}>
    {(data) => {
      const races = [
        { name: "Bellato", key: "bellato", value: data.races?.bellato ?? null },
        { name: "Cora", key: "cora", value: data.races?.cora ?? null },
        { name: "Accretia", key: "accretia", value: data.races?.accretia ?? null },
      ];
      return <section className="account-change-card server-data-card status-panel" aria-labelledby="status-title">
          <div className="status-snapshot">
            <h2 id="status-title">Server snapshot</h2>
            <div className="status-total">
              <strong>{data.races === null ? "Unavailable" : data.races.total.toLocaleString()}</strong>
              <span>Players in race total</span>
            </div>
            <p className="status-timestamp">Last update: {data.last_updated.replace("T", " ")} (file time; timezone unspecified)</p>
            <div className="status-races">
              {races.map((race) => {
                const percent = race.value !== null && data.races !== null && data.races.total > 0
                  ? Math.min(100, Math.max(0, race.value / data.races.total * 100)) : 0;
                return <div className={`status-race status-race-${race.key}`} key={race.key}>
                  <span className="status-race-icon" aria-hidden="true">{race.name[0]}</span>
                  <span className="status-race-name">{race.name}</span>
                  <span className="status-race-track" aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>
                  <strong>{race.value === null ? "Unavailable" : race.value.toLocaleString()}</strong>
                </div>;
              })}
            </div>
            <p className="status-note">Recorded values, not a live availability check. Race total is the sum of the three race counts.</p>
          </div>
        </section>;
    }}
  </ServerDataPage>;
}
