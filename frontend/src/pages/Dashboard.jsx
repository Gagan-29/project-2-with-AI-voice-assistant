import { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import SupportChat from "../components/SupportChat";
import SymptomChecker from "../components/SymptomChecker";
import GenieCompanion from "../components/GenieCompanion";
import hospitalBuilding from "../assets/hospital_building.png";
import medicalTeam from "../assets/hero_medical_team.png";
import doctorConsultation from "../assets/doctor_consultation.png";


function Card({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-black/40 p-6 shadow-xl backdrop-blur-md hover:scale-[1.02] transition-all duration-300">
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h2>
      <div className="mt-4 text-base font-medium text-slate-600 dark:text-slate-300">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const { auth, logout } = useAuth();
  const [genieSymptoms, setGenieSymptoms] = useState("");

  // Initialize state from local storage. If not set, default to true.
  const [showGenie, setShowGenie] = useState(() => {
    const saved = localStorage.getItem("genie_visible");
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Persist visibility state
  useEffect(() => {
    localStorage.setItem("genie_visible", JSON.stringify(showGenie));
  }, [showGenie]);

  const handleGenieCollect = (text) => {
    setGenieSymptoms(text);
    // Removed setShowGenie(false) as per instruction. Genie will remain visible after collection.
  };

  if (!auth) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed flex flex-col transition-colors duration-300">
        {/* Main Content Centered */}
        {/* Hero Section */}
        <div className="flex-1 flex flex-col">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

              {/* Left Content */}
              <div className="flex flex-col gap-8 text-center lg:text-left">
                <div className="space-y-4">
                  <h1 className="text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight transition-colors">
                    Advanced Healthcare <br />
                    <span className="text-amber-500">Reimagined.</span>
                  </h1>
                  <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 transition-colors">
                    Experience state-of-the-art medical management with AI-driven triage, seamless appointments, and 24/7 expert support.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <a
                    className="rounded-xl bg-amber-500 px-8 py-4 text-base font-bold text-white dark:text-black shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:scale-105 transition-all"
                    href="/login"
                  >
                    Login
                  </a>
                  <a
                    className="rounded-xl border-2 border-amber-500 bg-transparent px-8 py-4 text-base font-bold text-amber-500 dark:text-amber-400 hover:bg-amber-500/10 hover:scale-105 transition-all"
                    href="/register"
                  >
                    Register
                  </a>
                </div>

                <div className="mt-4 flex items-center justify-center lg:justify-start gap-2 text-sm text-slate-500 dark:text-slate-400 transition-colors">
                  <div className="flex -space-x-2">
                    <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-black"></div>
                    <div className="h-8 w-8 rounded-full bg-slate-300 dark:bg-slate-600 border-2 border-white dark:border-black"></div>
                    <div className="h-8 w-8 rounded-full bg-slate-400 dark:bg-slate-500 border-2 border-white dark:border-black"></div>
                  </div>
                  <span>Trusted by 10,000+ patients</span>
                </div>
              </div>

              {/* Right Image */}
              <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                <div className="absolute -inset-4 rounded-3xl bg-amber-500/20 blur-xl opacity-50"></div>
                <img
                  src={hospitalBuilding}
                  alt="Modern Hospital"
                  className="relative rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl transform hover:scale-[1.01] transition-transform duration-500"
                />
              </div>
            </div>
          </div>

          {/* Features Section */}
          <div className="py-20 bg-slate-100 dark:bg-black/20 transition-colors">
            <div className="mx-auto max-w-7xl px-6">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 transition-colors">Why Choose HealthPlus?</h2>
                <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto transition-colors">
                  We combine cutting-edge technology with compassionate care to ensure the best outcomes for you and your family.
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {/* Feature 1 */}
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black/40 overflow-hidden hover:shadow-xl dark:hover:bg-white/5 transition-all group">
                  <div className="h-48 overflow-hidden">
                    <img src={medicalTeam} alt="Expert Team" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">Expert Medical Team</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Our diverse team of specialists represents the pinnacle of medical expertise, dedicated to your well-being.
                    </p>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black/40 overflow-hidden hover:shadow-xl dark:hover:bg-white/5 transition-all group">
                  <div className="h-48 overflow-hidden">
                    <img src={doctorConsultation} alt="Consultation" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">Patient-Centered Care</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      We listen. Every consultation is a partnership, ensuring you feel heard, understood, and cared for.
                    </p>
                  </div>
                </div>

                {/* Feature 3 (No Image, Icon-based) */}
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-black/40 p-6 flex flex-col justify-between hover:shadow-xl dark:hover:bg-white/5 transition-all group">
                  <div className="mb-6">
                    <div className="h-16 w-16 rounded-2xl bg-amber-500/20 flex items-center justify-center text-4xl mb-6 text-amber-500">
                      🤖
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">AI-Powered Triage</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Get instant symptom analysis and department recommendations with our advanced AI health assistant.
                    </p>
                  </div>
                  <a href="/login" className="text-sm font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400">Try Symptom Checker →</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Support Chat */}
        <SupportChat />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-6 shadow-lg backdrop-blur-md transition-colors">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white transition-colors">Dashboard</h1>
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors">
                Welcome back! <span className="font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wide">{auth.role}</span>
              </p>
              {auth.role === "patient" && !showGenie && (
                <button
                  onClick={() => setShowGenie(true)}
                  className="rounded-full bg-amber-500/10 dark:bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/30 dark:border-amber-500/50 hover:bg-amber-500/20 transition-colors"
                >
                  Summon Genie 🧞‍♂️
                </button>
              )}
            </div>
          </div>
          <button
            onClick={logout}
            className="rounded-xl bg-slate-200 dark:bg-slate-800 px-6 py-2.5 text-sm font-bold text-slate-800 dark:text-white shadow-md hover:bg-slate-300 dark:hover:bg-slate-900 transition-colors"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {auth.role === "patient" && (
            <>
              {/* Profile / quick actions could go here? For now, the portal card */}
              <Card title="Patient Portal">
                <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/patient">
                  <span>Access your health records and appointments</span>
                  <span className="text-lg">→</span>
                </a>
              </Card>

              {/* AI Symptom Triage */}
              <div className="md:col-span-2 lg:col-span-1">
                {showGenie && <GenieCompanion onCollect={handleGenieCollect} onClose={() => setShowGenie(false)} />}
                <SymptomChecker prefilledSymptoms={genieSymptoms} />
              </div>
            </>
          )}
          {auth.role === "doctor" && (
            <Card title="Doctor Portal">
              <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/doctor">
                <span>Manage appointments and patients</span>
                <span className="text-lg">→</span>
              </a>
            </Card>
          )}
          {auth.role === "lab" && (
            <Card title="Lab Portal">
              <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/lab">
                <span>Manage lab requests and reports</span>
                <span className="text-lg">→</span>
              </a>
            </Card>
          )}
          {auth.role === "receptionist" && (
            <Card title="Reception Portal">
              <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/reception">
                <span>Front desk and appointment management</span>
                <span className="text-lg">→</span>
              </a>
            </Card>
          )}
          {auth.role === "admin" && (
            <Card title="Admin Portal">
              <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/admin">
                <span>System administration and settings</span>
                <span className="text-lg">→</span>
              </a>
            </Card>
          )}
          {auth.role === "pharmacy" && (
            <Card title="Pharmacy Portal">
              <a className="flex items-center gap-2 text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/pharmacy">
                <span>Manage dispensing and inventory</span>
                <span className="text-lg">→</span>
              </a>
            </Card>
          )}
        </div>

        {/* Helpdesk Footer */}
        <div className="mt-8 flex justify-center">
          <div className="rounded-full border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-white/5 px-6 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 backdrop-blur-sm shadow-sm flex items-center gap-2 transition-colors">
            <span>Need help?</span>
            <span className="text-amber-500">Call +1-800-MED-HELP</span>
          </div>
        </div>

        <SupportChat />
      </div>
    </div>
  );
}


