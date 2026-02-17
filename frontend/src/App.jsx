const cards = [
  {
    title: "Patient",
    points: [
      "AI triage on symptoms",
      "Smart slot suggestions",
      "Records & lab reports",
      "Reminders for meds/follow-up",
    ],
  },
  {
    title: "Doctor",
    points: [
      "Approve/manage appointments",
      "Consultation notes",
      "Structured prescriptions",
      "Lab requests & follow-ups",
    ],
  },
  {
    title: "Lab",
    points: [
      "Request dashboard",
      "Priority filters",
      "Upload PDF/images",
      "Optional AI summaries",
    ],
  },
  {
    title: "Admin",
    points: [
      "RBAC for users",
      "Audit & access",
      "Utilization analytics",
      "Ops metrics",
    ],
  },
];

function App() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black text-slate-900 dark:text-slate-200 transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-400">
            AI-Powered Hospital Management
          </p>
          <h1 className="text-3xl font-bold md:text-4xl text-white">
            Patient • Doctor • Lab • Admin
          </h1>
          <p className="max-w-3xl text-slate-400">
            Full-stack scaffold with React, Tailwind, Express, MongoDB, JWT
            auth, and role-aware APIs ready for AI integrations (triage,
            prescription checks, report summarizer).
          </p>
          <div className="flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300 border border-amber-500/30">
              React + Tailwind
            </span>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300 border border-emerald-500/30">
              Express + MongoDB
            </span>
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300 border border-amber-500/30">
              JWT + RBAC
            </span>
            <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sky-300 border border-sky-500/30">
              AI-ready services
            </span>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-sm hover:bg-white/10 transition-colors"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-100">{card.title} Module</h2>
                <span className="text-xs uppercase tracking-wide text-slate-500">
                  Core flows
                </span>
              </div>
              <ul className="space-y-2 text-sm text-slate-400">
                {card.points.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-amber-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/10 p-6 text-sm text-slate-300">
          <h3 className="mb-2 text-base font-semibold text-amber-400">
            Next steps
          </h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Wire auth UI to `/api/auth/register` and `/api/auth/login`.</li>
            <li>
              Connect booking forms to `/api/appointments` and doctor dashboard
              to `/api/appointments/:id/status`.
            </li>
            <li>
              Integrate AI calls in `backend/src/services/ai.js` with your model
              providers.
            </li>
            <li>
              Hook lab upload to storage (S3/minio) and plug signed URLs into
              patient views.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default App;
