import { useEffect, useState, useRef } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import AmbulanceTracker from "../../components/AmbulanceTracker";


function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-6 shadow-xl backdrop-blur-md transition-colors">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 transition-colors">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function PatientPortal() {
  const { auth } = useAuth();
  const [symptoms, setSymptoms] = useState("");

  const [doctors, setDoctors] = useState([]);
  const [department, setDepartment] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [triage, setTriage] = useState(null);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);
  const [error, setError] = useState("");
  const [showAmbulance, setShowAmbulance] = useState(false);

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };



  useEffect(() => {
    if (isChatOpen) scrollToBottom();
  }, [chatHistory, isChatOpen]);

  const handleStartChat = () => {
    if (!symptoms.trim()) return;
    setIsChatOpen(true);
    if (chatHistory.length === 0) {
      // Setup initial context
      const contextMsg = { role: "user", content: `I have these symptoms: ${symptoms}` };
      const newHistory = [contextMsg];
      setChatHistory(newHistory);
      runChat(newHistory);
    }
  };

  const runChat = async (history) => {
    setChatLoading(true);
    try {
      const res = await api.post("/triage/chat", { messages: history });
      setChatHistory((prev) => [...prev, { role: "assistant", content: res.data.response }]);
    } catch (err) {
      setChatHistory((prev) => [...prev, { role: "assistant", content: "Error: Could not connect to AI assistant." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = { role: "user", content: chatInput };
    const newHistory = [...chatHistory, newMsg];

    setChatHistory(newHistory);
    setChatInput("");
    runChat(newHistory);
  };

  const loadAll = async () => {
    const [a, p, r] = await Promise.all([
      api.get("/appointments"),
      api.get("/patient/prescriptions"),
      api.get("/patient/reports"),
    ]);
    setAppointments(a.data);
    setPrescriptions(p.data);
    setReports(r.data);
  };

  const loadDoctors = async () => {
    const res = await api.get("/doctors");
    setDoctors(res.data);
    if (res.data.length && !department) {
      setDepartment(res.data[0].department || "");
    }
  };

  useEffect(() => {
    if (!auth) return;
    loadDoctors().catch(() => { });
    loadAll().catch(() => { });
  }, [auth]);

  if (!auth) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black p-6 transition-colors duration-300">
        <a className="text-amber-500" href="/login">
          Login
        </a>
      </div>
    );
  }
  if (auth.role !== "patient") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black p-6 transition-colors duration-300">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This page is for patients. Your role is <b>{auth.role}</b>.
        </p>
      </div>
    );
  }

  const requestAppointment = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/appointments", {
        doctorId,
        slot: { start: new Date(slotStart), end: new Date(slotEnd) },
        symptoms,
      });
      setSymptoms("");
      setTriage(null);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to request appointment");
    }
  };

  const analyzeSymptoms = async (manualSymptoms = null) => {
    setError("");
    setShowAmbulance(false);
    const symptomsToSend = typeof manualSymptoms === "string" ? manualSymptoms : symptoms;
    try {
      const res = await api.post("/triage", { symptoms: symptomsToSend });
      setTriage(res.data);
      if (res.data.severity === "critical" || res.data.severity === "CRITICAL") {
        setShowAmbulance(true);
      }
      if (res.data?.suggestedDepartment) {
        // only auto-select if that department exists in our doctor list
        const hasDept = doctors.some((d) => (d.department || "General") === res.data.suggestedDepartment);
        if (hasDept) setDepartment(res.data.suggestedDepartment);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Triage failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
        <div className="flex items-center justify-between rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-6 shadow-xl backdrop-blur-md transition-colors">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white transition-colors">Patient Portal</h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-300 transition-colors">
              Welcome, <span className="font-bold text-slate-900 dark:text-white transition-colors">{auth.name || "Patient"}</span>
            </p>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 transition-colors">
              Profile ID: <span className="font-mono">{auth.profileId || "-"}</span>
            </p>
          </div>
          <a
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 dark:bg-white/5 px-4 py-2 text-sm font-bold text-amber-600 dark:text-amber-400 shadow-sm hover:bg-amber-500/20 dark:hover:bg-white/10 hover:shadow-md transition-all"
            href="/"
          >
            ← Dashboard
          </a>
        </div>

        <Section title="Symptom entry + appointment request">
          <form onSubmit={requestAppointment} className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Symptoms</label>
              <textarea
                className="min-h-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 placeholder-slate-400 dark:placeholder-slate-500"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe symptoms (e.g., fever, cough...)"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={analyzeSymptoms}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
                >
                  Analyze symptoms
                </button>
                {triage ? (
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    Severity:{" "}
                    <span className={triage.severity === "critical" ? "font-semibold text-red-500 dark:text-red-400" : "font-semibold text-emerald-600 dark:text-emerald-400"}>
                      {triage.severity}
                    </span>
                    {" · "}Suggested: <span className="font-semibold">{triage.suggestedDepartment}</span>
                    {triage.reasoning && (
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 italic">
                        "{triage.reasoning}"
                      </div>
                    )}
                    {triage.severity === "critical" || triage.severity === "CRITICAL" ? (
                      <button
                        type="button"
                        onClick={() => setShowAmbulance(true)}
                        className="mt-2 rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-500 dark:text-red-400 hover:bg-red-500/20 transition-colors flex items-center gap-2"
                      >
                        <span>🚑</span> Track Ambulance
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartChat}
                        className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors flex items-center gap-2"
                      >
                        <span>💬</span> Chat with AI Doctor
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">
                    Tip: click “Analyze symptoms” to get suggested department.
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Department</label>
                <select
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 transition-all"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setDoctorId("");
                  }}
                >
                  {[...new Set(doctors.map((d) => d.department || "General"))].map((dept) => (
                    <option key={dept} value={dept} className="bg-white dark:bg-black text-slate-900 dark:text-slate-200">
                      {dept || "General"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Doctor</label>
                <select
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 transition-all"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                >
                  <option value="" className="bg-white dark:bg-black text-slate-900 dark:text-slate-200">Select doctor</option>
                  {doctors
                    .filter((d) => (department ? d.department === department : true))
                    .map((d) => (
                      <option key={d._id} value={d._id} className="bg-white dark:bg-black text-slate-900 dark:text-slate-200">
                        {d.name} — {d.department || "General"}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Start</label>
                <input
                  type="datetime-local"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 placeholder-slate-400 dark:placeholder-slate-500"
                  value={slotStart}
                  onChange={(e) => setSlotStart(e.target.value)}
                  style={{ colorScheme: "light dark" }}
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">End</label>
                <input
                  type="datetime-local"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 placeholder-slate-400 dark:placeholder-slate-500"
                  value={slotEnd}
                  onChange={(e) => setSlotEnd(e.target.value)}
                  style={{ colorScheme: "light dark" }}
                />
              </div>
            </div>

            {error ? (
              <div className="rounded-lg bg-red-100 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            ) : null}

            <button className="w-fit rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white dark:text-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:scale-105 transition-all">
              Request appointment
            </button>
          </form>
        </Section>

        <Section title="My appointments">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="text-xs font-bold uppercase text-slate-500 dark:text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2">Status</th>
                  <th className="py-2">Severity</th>
                  <th className="py-2">Start</th>
                  <th className="py-2">Doctor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="py-2">{a.status}</td>
                    <td className="py-2">{a.severity}</td>
                    <td className="py-2">
                      {a.slot?.start ? new Date(a.slot.start).toLocaleString() : "-"}
                    </td>
                    <td className="py-2">
                      {a.doctorId?.name || "-"}{" "}
                      <span className="text-xs text-slate-500">
                        {a.doctorId?.department ? `(${a.doctorId.department})` : ""}
                      </span>
                    </td>
                  </tr>
                ))}
                {!appointments.length ? (
                  <tr>
                    <td className="py-3 text-slate-500" colSpan={4}>
                      No appointments yet
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="My prescriptions">
          <div className="space-y-3">
            {prescriptions.map((p) => (
              <div key={p._id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Created: {p.createdAt ? new Date(p.createdAt).toLocaleString() : "-"}
                  </span>
                </div>
                <ul className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {(p.items || []).map((it) => {
                    const timingLines = [];
                    const t = it.timing || {};
                    if (t.morning?.enabled) {
                      timingLines.push(
                        `Morning — ${t.morning.beforeFood ? "before food" : "after food"}`
                      );
                    }
                    if (t.afternoon?.enabled) {
                      timingLines.push(
                        `Afternoon — ${t.afternoon.beforeFood ? "before food" : "after food"}`
                      );
                    }
                    if (t.night?.enabled) {
                      timingLines.push(
                        `Night — ${t.night.beforeFood ? "before food" : "after food"}`
                      );
                    }
                    return (
                      <li key={it.name} className="rounded-lg bg-slate-100 dark:bg-white/5 p-3">
                        <div>
                          <b>{it.name}</b> — {it.dosage || "dosage n/a"} —{" "}
                          {it.durationDays ? `${it.durationDays} days` : "duration n/a"}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {timingLines.length ? (
                            <>
                              <span className="font-semibold">When to take: </span>
                              {timingLines.join(" · ")}
                            </>
                          ) : (
                            <span className="italic">Timing not specified</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {!prescriptions.length ? (
              <div className="text-sm text-slate-500">No prescriptions yet</div>
            ) : null}
          </div>
        </Section>

        <Section title="My lab reports">
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r._id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{r.mime || "report"}</div>
                  <a className="text-sm text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300" href={r.fileUrl} target="_blank">
                    Open file
                  </a>
                </div>
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  <div className="text-xs uppercase text-slate-400 dark:text-slate-500">AI summary</div>
                  <div className="mt-1">{r.aiSummaryPatient || "-"}</div>
                </div>
              </div>
            ))}
            {!reports.length ? (
              <div className="text-sm text-slate-500">No lab reports yet</div>
            ) : null}
          </div>
        </Section>
        <Section title="Medical History">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Past Consultations</h3>
              {prescriptions.map((p) => (
                <div key={p._id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-xs text-amber-600 dark:text-amber-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                    <span className="text-xs text-slate-500">Dr. {p.doctorId?.name}</span>
                  </div>
                  {p.consultationId && (
                    <div className="mb-2 text-sm bg-slate-100 dark:bg-white/5 p-2 rounded">
                      <div className="text-slate-700 dark:text-slate-300"><span className="font-semibold">Diagnosis:</span> {p.consultationId.diagnosis || "N/A"}</div>
                      {p.consultationId.summary && <div className="text-slate-500 dark:text-slate-400 mt-1 italic">{p.consultationId.summary}</div>}
                    </div>
                  )}
                  <div className="text-xs font-semibold mb-1 text-slate-600 dark:text-slate-300">Prescribed Medicines:</div>
                  <ul className="text-xs space-y-1 ml-3 list-disc text-slate-500 dark:text-slate-400">
                    {(p.items || []).map((it) => (
                      <li key={it.name}>{it.name} ({it.dosage}) - {it.durationDays} days</li>
                    ))}
                  </ul>
                </div>
              ))}
              {!prescriptions.length && <p className="text-sm text-slate-500">No consultations found.</p>}
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Lab Reports</h3>
              {reports.map((r) => (
                <div key={r._id} className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm">
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    <a
                      className="text-xs text-amber-500 dark:text-amber-400 underline"
                      href={r.fileUrl?.startsWith("http") ? r.fileUrl : `http://localhost:4000${r.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View PDF
                    </a>
                  </div>
                  <div className="text-xs text-slate-500 mb-2">{r.labRequestId?.tests?.map(t => t.name).join(", ") || "Lab Report"}</div>
                  {r.aiSummaryPatient && (
                    <div className="bg-slate-100 dark:bg-white/5 p-2 rounded border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
                      <strong>AI Summary:</strong> {r.aiSummaryPatient}
                    </div>
                  )}
                </div>
              ))}
              {!reports.length && <p className="text-sm text-slate-500">No reports found.</p>}
            </div>
          </div>
        </Section>
      </div>

      {/* Chat Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 dark:bg-black/80 backdrop-blur-sm p-4 transition-colors">
          <div className="flex h-[600px] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/50 p-4 transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                <h3 className="font-bold text-slate-800 dark:text-slate-200">AI Medical Assistant</h3>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="h-8 w-8 rounded-full bg-slate-200 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-black/50 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent transition-colors">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-md transition-colors ${msg.role === "user"
                      ? "bg-amber-100 dark:bg-amber-500/10 text-slate-900 dark:text-amber-100 border border-amber-200 dark:border-amber-500/20 rounded-tr-sm"
                      : "bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-tl-sm shadow-sm"
                      }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-white dark:bg-slate-800/50 px-4 py-2 text-sm text-slate-500 dark:text-slate-400 animate-pulse border border-slate-200 dark:border-slate-700/50 rounded-tl-sm shadow-sm transition-colors">
                    AI is typing...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendChat} className="border-t border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/50 p-3 transition-colors">
              <div className="flex gap-2">
                <input
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all shadow-sm"
                  placeholder="Ask a follow-up question..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={chatLoading}
                />
                <button
                  type="button"
                  onClick={handleSendChat}
                  disabled={chatLoading}
                  className="rounded-xl bg-amber-500 dark:bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600 dark:hover:bg-amber-500 disabled:opacity-50 transition-all shadow-md"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAmbulance && (
        <AmbulanceTracker onClose={() => setShowAmbulance(false)} />
      )}
    </div>
  );
}


