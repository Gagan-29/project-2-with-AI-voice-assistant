import { useEffect, useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";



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

export default function DoctorPortal() {
  const { auth } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");

  const [selectedAppointmentId, setSelectedAppointmentId] = useState("");
  const [appointmentId, setAppointmentId] = useState("");
  const [patientId, setPatientId] = useState("");
  const [summary, setSummary] = useState("");
  const [diagnosis, setDiagnosis] = useState("");

  const [rxItems, setRxItems] = useState([{
    name: "",
    dosage: "",
    durationDays: 5,
    timing: {
      morning: { enabled: true, beforeFood: false },
      afternoon: { enabled: false, beforeFood: false },
      night: { enabled: true, beforeFood: false },
    }
  }]);

  const [labPatientId, setLabPatientId] = useState("");
  const [labAppointmentId, setLabAppointmentId] = useState("");
  const [labTests, setLabTests] = useState([{ name: "" }]);

  const [patientHistory, setPatientHistory] = useState([]);
  const [patientReports, setPatientReports] = useState([]);

  const load = async () => {
    const a = await api.get("/appointments");
    setAppointments(a.data);
  };

  useEffect(() => {
    if (!auth) return;
    load().catch(() => { });
  }, [auth]);

  useEffect(() => {
    if (patientId) {
      // Fetch history
      api.get(`/consultations/history?patientId=${patientId}`)
        .then(res => setPatientHistory(res.data))
        .catch(err => console.error(err));
      // Fetch reports
      api.get(`/labs/reports?patientId=${patientId}`)
        .then(res => setPatientReports(res.data))
        .catch(err => console.error(err));
    } else {
      setPatientHistory([]);
      setPatientReports([]);
    }
  }, [patientId]);

  if (!auth) return <div className="min-h-screen bg-slate-50 dark:bg-black p-6 text-slate-900 dark:text-white transition-colors duration-300">Login required</div>;
  if (auth.role !== "doctor")
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black p-6 text-slate-900 dark:text-white transition-colors duration-300">
        Doctor-only. Your role is <b>{auth.role}</b>.
      </div>
    );

  const updateStatus = async (id, status) => {
    setError("");
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      await load();
      alert(`Appointment status updated to ${status}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update");
    }
  };

  const createConsultation = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/consultations", {
        appointmentId,
        summary,
        diagnosis,
        prescription: {
          patientId,
          items: rxItems.map(i => ({
            ...i,
            durationDays: Number(i.durationDays)
          })),
        },
      });
      setSummary("");
      setDiagnosis("");
      setRxItems([{
        name: "",
        dosage: "",
        durationDays: 5,
        timing: {
          morning: { enabled: true, beforeFood: false },
          afternoon: { enabled: false, beforeFood: false },
          night: { enabled: true, beforeFood: false },
        }
      }]);
      alert("Consultation created successfully!");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create consultation");
    }
  };

  const createLabRequest = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/labs/requests", {
        appointmentId: labAppointmentId,
        patientId: labPatientId,
        tests: labTests
          .map((t) => t.name.trim())
          .filter(Boolean)
          .map((name) => ({ type: name, name, priority: "normal" })),
      });
      setLabTests([{ name: "" }]);
      alert("Lab request created!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create lab request");
    }
  };

  const appointmentsByPatient = appointments.reduce((acc, a) => {
    const pid = a.patientId?._id || a.patientId || "unknown";
    if (!acc[pid]) {
      acc[pid] = {
        patientId: pid,
        patientName: a.patientId?.demographics?.name || "Patient",
        items: [],
      };
    }
    acc[pid].items.push(a);
    return acc;
  }, {});
  const groupedPatients = Object.values(appointmentsByPatient).sort((a, b) =>
    a.patientName.localeCompare(b.patientName)
  );

  const selectAppointment = (apptId) => {
    setSelectedAppointmentId(apptId);
    const appt = appointments.find((a) => a._id === apptId);
    const pid = appt?.patientId?._id || "";
    setAppointmentId(apptId || "");
    setPatientId(pid);
    setLabAppointmentId(apptId || "");
    setLabPatientId(pid);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
        <div className="flex items-center justify-between rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-6 shadow-xl backdrop-blur-md transition-colors">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white transition-colors">Doctor Portal</h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-300 transition-colors">
              Welcome, <span className="font-bold text-slate-900 dark:text-white transition-colors">{auth.name || "Doctor"}</span>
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

        {error ? (
          <div className="rounded-xl bg-red-100 dark:bg-red-900/20 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</div>
        ) : null}

        <Section title="Appointments (grouped by patient)">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Select appointment (auto-fills forms)</label>
              <select
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all font-mono text-xs md:text-sm"
                value={selectedAppointmentId}
                onChange={(e) => selectAppointment(e.target.value)}
              >
                <option className="bg-white dark:bg-black text-slate-900 dark:text-slate-300" value="">Select...</option>
                {appointments
                  .slice()
                  .sort((a, b) => new Date(a?.slot?.start || 0) - new Date(b?.slot?.start || 0))
                  .map((a) => (
                    <option className="bg-white dark:bg-black text-slate-900 dark:text-slate-300" key={a._id} value={a._id}>
                      {a.patientId?.demographics?.name || "Patient"} —{" "}
                      {a.slot?.start ? new Date(a.slot.start).toLocaleString() : "-"} ({a.status})
                    </option>
                  ))}
              </select>
              <p className="text-xs text-slate-500 dark:text-slate-500">
                Appointment ID and Patient ID are auto-filled below after selection.
              </p>
            </div>

            {groupedPatients.map((p) => (
              <div key={p.patientId} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {p.patientName}{" "}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{p.patientId}</span>
                  </div>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                    <thead className="text-xs uppercase text-slate-500 dark:text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2">Start</th>
                        <th className="py-2">Status</th>
                        <th className="py-2">Appointment</th>
                        <th className="py-2">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {p.items
                        .slice()
                        .sort((a, b) => new Date(a?.slot?.start || 0) - new Date(b?.slot?.start || 0))
                        .map((a) => (
                          <tr key={a._id}>
                            <td className="py-2">
                              {a.slot?.start ? new Date(a.slot.start).toLocaleString() : "-"}
                            </td>
                            <td className="py-2">{a.status}</td>
                            <td className="py-2 font-mono text-xs">{a._id}</td>
                            <td className="py-2">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => selectAppointment(a._id)}
                                  className="rounded-md border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-black/60 px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                                >
                                  Use
                                </button>
                                {a.status !== "completed" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => updateStatus(a._id, "approved")}
                                      className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateStatus(a._id, "cancelled")}
                                      className="rounded-md bg-slate-800 px-3 py-1 text-xs font-semibold text-white"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => updateStatus(a._id, "completed")}
                                      className="rounded-md bg-amber-500 px-3 py-1 text-xs font-semibold text-black"
                                    >
                                      Complete
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {!appointments.length ? (
              <div className="text-sm text-slate-500">No appointments yet</div>
            ) : null}
          </div>
        </Section>

        <Section title="Create consultation + structured prescription (demo)">
          <form onSubmit={createConsultation} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Appointment ID</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 font-mono text-xs"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  placeholder="Auto-filled from selection above"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Patient profile ID</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 font-mono text-xs"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="Auto-filled from selection above"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Diagnosis</label>
              <input
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g., Viral fever"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Consultation summary</label>
              <textarea
                className="min-h-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Observations + notes..."
              />
            </div>

            <div className="space-y-6">
              {rxItems.map((item, index) => (
                <div key={index} className="rounded-xl border border-slate-200 dark:border-white/10 p-4 bg-white/50 dark:bg-white/5 shadow-sm">
                  <div className="flex justify-between mb-4 item-center border-b border-slate-200 dark:border-white/10 pb-2">
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">Medicine #{index + 1}</h4>
                    {rxItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRxItems(prev => prev.filter((_, i) => i !== index))}
                        className="text-red-500 dark:text-red-400 text-xs hover:bg-red-100 dark:hover:bg-red-900/20 px-2 py-1 rounded transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Medicine name</label>
                      <input
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                        value={item.name}
                        onChange={(e) => {
                          const n = [...rxItems]; n[index].name = e.target.value; setRxItems(n);
                        }}
                        placeholder="Paracetamol"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Dosage</label>
                      <input
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                        value={item.dosage}
                        onChange={(e) => {
                          const n = [...rxItems]; n[index].dosage = e.target.value; setRxItems(n);
                        }}
                        placeholder="500mg"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Duration (days)</label>
                      <input
                        type="number"
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                        value={item.durationDays}
                        onChange={(e) => {
                          const n = [...rxItems]; n[index].durationDays = e.target.value; setRxItems(n);
                        }}
                        min={1}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black/40 p-4 md:grid-cols-3">
                    {["morning", "afternoon", "night"].map((timeOfDay) => (
                      <div key={timeOfDay} className="grid gap-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1)}
                          </label>
                          <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <input
                              type="checkbox"
                              checked={item.timing[timeOfDay].enabled}
                              onChange={(e) => {
                                const n = [...rxItems];
                                n[index].timing[timeOfDay].enabled = e.target.checked;
                                setRxItems(n);
                              }}
                            />
                            Enable
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <input
                              type="radio"
                              name={`${timeOfDay}-food-${index}`}
                              disabled={!item.timing[timeOfDay].enabled}
                              checked={item.timing[timeOfDay].beforeFood === true}
                              onChange={() => {
                                const n = [...rxItems];
                                n[index].timing[timeOfDay].beforeFood = true;
                                setRxItems(n);
                              }}
                            />
                            Before
                          </label>
                          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <input
                              type="radio"
                              name={`${timeOfDay}-food-${index}`}
                              disabled={!item.timing[timeOfDay].enabled}
                              checked={item.timing[timeOfDay].beforeFood === false}
                              onChange={() => {
                                const n = [...rxItems];
                                n[index].timing[timeOfDay].beforeFood = false;
                                setRxItems(n);
                              }}
                            />
                            After
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setRxItems([...rxItems, {
                  name: "",
                  dosage: "",
                  durationDays: 5,
                  timing: {
                    morning: { enabled: true, beforeFood: false },
                    afternoon: { enabled: false, beforeFood: false },
                    night: { enabled: true, beforeFood: false },
                  }
                }])}
                className="w-full rounded-lg border border-dashed border-amber-500/50 bg-amber-500/10 py-3 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
              >
                + Add Another Medicine
              </button>
            </div>

            <button className="w-fit rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white dark:text-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:scale-105 transition-all">
              Save consultation
            </button>
          </form>
        </Section>

        <Section title="Create lab request (demo)">
          <form onSubmit={createLabRequest} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Appointment ID</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 font-mono text-xs"
                  value={labAppointmentId}
                  onChange={(e) => setLabAppointmentId(e.target.value)}
                  placeholder="Auto-filled from selection above"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Patient profile ID</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 font-mono text-xs"
                  value={labPatientId}
                  onChange={(e) => setLabPatientId(e.target.value)}
                  placeholder="Auto-filled from selection above"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Lab Tests</label>
              {labTests.map((test, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2"
                    value={test.name}
                    onChange={(e) => {
                      const newTests = [...labTests];
                      newTests[index].name = e.target.value;
                      setLabTests(newTests);
                    }}
                    placeholder="e.g. Blood Test, X-Ray"
                  />
                  {labTests.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLabTests(prev => prev.filter((_, i) => i !== index))}
                      className="rounded bg-red-100 dark:bg-red-900/20 p-2 text-red-600 dark:text-red-500 hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors"
                      title="Remove test"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setLabTests([...labTests, { name: "" }])}
                className="text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300"
              >
                + Add another test
              </button>
            </div>
            <button className="w-fit rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white dark:text-black">
              Send lab request
            </button>
          </form>
        </Section>

        {patientId && (
          <Section title="Patient History & Reports">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Consultation History */}
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4">
                <h3 className="mb-3 font-semibold text-slate-800 dark:text-slate-200">Past Consultations</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                  {patientHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">No history found.</p>
                  ) : (
                    patientHistory.map(h => (
                      <div key={h._id} className="rounded bg-white dark:bg-white/5 p-3 border border-slate-200 dark:border-white/10 text-sm">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium text-amber-600 dark:text-amber-400">{new Date(h.createdAt).toLocaleDateString()}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">Dr. {h.doctorId?.name}</span>
                        </div>
                        {h.consultationId && (
                          <div className="mb-1">
                            <div className="font-semibold text-xs text-slate-700 dark:text-slate-300">Diagnosis: {h.consultationId.diagnosis || "N/A"}</div>
                            {h.consultationId.summary && (
                              <div className="text-slate-600 dark:text-slate-400 text-xs mt-1">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">Summary:</span> {h.consultationId.summary}
                              </div>
                            )}
                          </div>
                        )}
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Rx: {h.items.map(i => i.name).join(", ")}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Lab Reports */}
              <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4">
                <h3 className="mb-3 font-semibold text-slate-800 dark:text-slate-200">Lab Reports</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
                  {patientReports.length === 0 ? (
                    <p className="text-xs text-slate-500">No reports found.</p>
                  ) : (
                    patientReports.map(r => (
                      <div key={r._id} className="rounded bg-white dark:bg-white/5 p-3 border border-slate-200 dark:border-white/10 text-sm">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{r.labRequestId?.tests?.map(t => t.name).join(", ") || "Lab Report"}</span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <a
                            href={r.fileUrl?.startsWith("http") ? r.fileUrl : `http://localhost:4000${r.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 rounded bg-amber-500/10 px-2 py-1 text-center text-xs text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 border border-amber-500/30"
                          >
                            View PDF
                          </a>
                        </div>
                        {r.aiSummaryDoctor && (
                          <div className="mt-2 text-xs bg-slate-50 dark:bg-white/5 p-2 rounded border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300">
                            <strong>AI Summary:</strong> {r.aiSummaryDoctor}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </Section>
        )}
      </div>
    </div >
  );
}


