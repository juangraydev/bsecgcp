"use client";

import ServerDataPage from "@/components/server-data-page";
import { isBannedUsers } from "@/lib/server-data";

export default function BannedUsersPage() {
  return <ServerDataPage title="Banned Users" description="Browse records from the server ban table."
    resource="banned-users" validate={isBannedUsers}>
    {(data) => <section className="account-change-card server-data-card" aria-labelledby="ban-list-title">
      <div className="server-section-heading">
        <div><h2 id="ban-list-title">Ban records</h2><p>Records may include expired bans that remain in the database.</p></div>
        <span className="server-count">{data.banned_users.length} records</span>
      </div>
      {data.banned_users.length === 0 ? <p>No ban records found.</p> :
        <div className="server-table-scroll"><table className="server-table">
          <thead><tr><th scope="col">Account</th><th scope="col">Start date</th><th scope="col">Period</th><th scope="col">Kind</th><th scope="col">Reason</th><th scope="col">Reason type</th></tr></thead>
          <tbody>{data.banned_users.map((ban, index) => <tr key={index}>
            <td>{ban.username || "Unknown"}</td><td>{ban.start_date?.replace("T", " ") ?? "—"}</td>
            <td>{ban.period ?? "—"}</td><td>{ban.kind ?? "—"}</td><td>{ban.reason || "—"}</td><td>{ban.reason_type ?? "—"}</td>
          </tr>)}</tbody>
        </table></div>}
    </section>}
  </ServerDataPage>;
}
