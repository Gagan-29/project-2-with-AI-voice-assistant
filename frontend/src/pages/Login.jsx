import { useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";


export default function Login() {
  const { login } = useAuth();
  const [role, setRole] = useState("patient"); // Default to patient
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Multiple profiles state
  const [profiles, setProfiles] = useState([]);
  const [showProfileSelector, setShowProfileSelector] = useState(false);

  const onSubmit = async (e, targetUserId = null) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        email: identifier, // 'email' field used for mobile/name input
        password,
        targetUserId
      };
      const res = await api.post("/auth/login", payload);

      if (res.data.status === "multiple_profiles") {
        setProfiles(res.data.profiles);
        setShowProfileSelector(true);
        setLoading(false);
        return;
      }

      // Check role mismatch if needed, but not critical
      login(res.data);
      if (res.data.role === "pharmacy") {
        window.location.href = "/pharmacy";
      } else if (res.data.role === "doctor") {
        window.location.href = "/doctor";
      } else if (res.data.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/patient";
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Login failed");
      setLoading(false);
    }
  };

  const handleProfileSelect = (userId) => {
    onSubmit(null, userId);
  };

  if (showProfileSelector) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed justify-center p-4 transition-colors duration-300">
        <div className="w-full max-w-md flex flex-col gap-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-8 shadow-2xl backdrop-blur-md">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Select Profile</h1>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">Multiple accounts found. Who is logging in?</p>
            {profiles.map(p => (
              <button
                key={p.userId}
                onClick={() => handleProfileSelect(p.userId)}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 shadow-sm hover:border-amber-500 hover:bg-slate-50 dark:hover:bg-white/10 transition-all text-left backdrop-blur-sm"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{p.name || "Unknown"}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{p.role === "patient" ? `Age: ${p.age || "?"}` : p.role}</div>
                </div>
                <div className="text-amber-500 dark:text-amber-400">→</div>
              </button>
            ))}
            <button
              onClick={() => { setShowProfileSelector(false); setProfiles([]); }}
              className="mt-4 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            >
              ← Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md flex flex-col gap-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-8 shadow-2xl backdrop-blur-md">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Login</h1>
        <form
          onSubmit={(e) => onSubmit(e)}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">I am a</label>
            <select
              className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="lab">Lab</option>
              <option value="receptionist">Receptionist</option>
              <option value="pharmacy">Pharmacy</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {role === "patient" ? "Mobile Number" : "Email"}
            </label>
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 placeholder-slate-400 dark:placeholder-slate-500"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                role === "patient" ? "9876543210" : "you@hospital.com"
              }
              type={role === "patient" ? "tel" : "email"}
            />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
            <input
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 placeholder-slate-400 dark:placeholder-slate-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              type="password"
            />
          </div>
          {error ? (
            <div className="mt-3 rounded-lg bg-red-100 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          ) : null}
          <button
            disabled={loading}
            className="mt-5 w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white dark:text-black disabled:opacity-50 hover:bg-amber-600 transition-colors"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <a className="text-sm text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/register">
          Create an account
        </a>
      </div>
    </div>
  );
}


