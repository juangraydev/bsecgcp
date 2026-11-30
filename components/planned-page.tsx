export default function PlannedPage({ section, title }: { section: string; title: string }) {
  return (
    <main className="dashboard-page">
      <div className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <span className="eyebrow">{section.toUpperCase()}</span>
            <h1>{title}<span className="accent">.</span></h1>
            <p>This page is planned for a future update.</p>
          </div>
          <span className="online-badge">COMING SOON</span>
        </div>
        <section className="panel placeholder-panel" aria-label={`${title} content`}>
          <div className="placeholder-icon" aria-hidden="true">◇</div>
          <h2>No data available</h2>
          <p>{title} is not available yet.</p>
        </section>
      </div>
    </main>
  );
}
