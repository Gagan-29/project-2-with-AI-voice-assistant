import { useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";


export default function Register() {
  const { login } = useAuth();
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [age, setAge] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body =
        role === "doctor"
          ? {
            email,
            password,
            role,
            doctorProfile: {
              name,
              department,
              specialties: specialties
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            },
          }
          : {
            email: email || undefined,
            mobile: mobile || undefined,
            password,
            role,
            demographics: { name, age: age ? Number(age) : undefined },
          };
      const res = await api.post("/auth/register", body);
      login(res.data);
      window.location.href = "/";
    } catch (err) {
      setError(err?.response?.data?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black bg-cover bg-center bg-fixed flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md flex flex-col gap-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/40 p-8 shadow-2xl backdrop-blur-md">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Register</h1>
        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Role</label>
            <select
              className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black text-slate-900 dark:text-slate-200 px-3 py-2 transition-all"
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
            <p className="text-xs text-slate-500 dark:text-slate-400">
              (For demo: you can create any role. In production, Admin/Lab would
              be controlled by admin.)
            </p>
          </div>

          {role === "doctor" ? (
            <div className="mt-4 grid gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Doctor name</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Jane Doe"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Department</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Cardiology"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Specialties (comma separated)
                </label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  placeholder="ECG, Heart Failure"
                />
              </div>
              {/* Doctor still uses Email */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Email</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doctor@hospital.com"
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Name</label>
                <input
                  className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              {/* Patient Fields: Mobile & Age instead of Email */}
              {role === "patient" ? (
                <>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Mobile Number</label>
                    <input
                      className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="9876543210"
                      type="tel"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Age</label>
                    <input
                      className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="25"
                      type="number"
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Email</label>
                  <input
                    className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Password</label>
            <input
              className="rounded-lg border border-slate-300 dark:border-white/10 bg-white dark:bg-black/50 text-slate-900 dark:text-slate-200 px-3 py-2 focus:ring-1 focus:ring-amber-500 transition-all"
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
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <a className="text-sm text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors" href="/login">
          Already have an account? Login
        </a>
      </div>
    </div>
  );
}


