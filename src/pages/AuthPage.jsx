import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { notify } from "../utils/toast";
import Button from "../components/ui/Button";
import PageTransition from "../components/layout/PageTransition";

const PHONE_RE = /^[0-9]{10}$/;

function Field({ label, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-white/50">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-brand-400 focus:bg-white/[0.07]";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const isRegister = mode === "register";

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: null }));
  }

  function validate() {
    const next = {};
    if (isRegister && !form.name.trim()) next.name = "Name is required";
    if (!form.email.trim()) next.email = "Email is required";
    if (!form.password || form.password.length < 6)
      next.password = "Password must be at least 6 characters";
    if (isRegister && form.phone && !PHONE_RE.test(form.phone))
      next.phone = "Enter a valid 10-digit phone number";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = isRegister
        ? await registerUser({
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            phone: form.phone.trim() || null,
          })
        : await loginUser({ email: form.email.trim(), password: form.password });

      login(response);
      notify.success(isRegister ? `Welcome to SquadPay, ${response.name}! 🎉` : `Welcome back, ${response.name}!`);
      navigate("/dashboard");
    } catch (err) {
      notify.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageTransition>
      <div className="grid min-h-svh grid-cols-1 lg:grid-cols-2">
        {/* Left illustration panel */}
        <div className="animated-gradient relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
          <div className="absolute inset-0 bg-black/20" />

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-lg font-black text-white backdrop-blur-sm">
              S
            </div>
            <span className="text-xl font-extrabold text-white">SquadPay</span>
          </motion.div>

          <div className="relative z-10 flex flex-1 items-center justify-center py-10">
            <div className="relative h-72 w-72">
              {[
                { emoji: "🍕", x: "10%", y: "10%", delay: 0 },
                { emoji: "🎬", x: "65%", y: "5%", delay: 0.6 },
                { emoji: "☕", x: "5%", y: "60%", delay: 1.2 },
                { emoji: "🎉", x: "70%", y: "65%", delay: 1.8 },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  className="animate-float absolute flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur-md shadow-xl"
                  style={{ left: item.x, top: item.y, animationDelay: `${item.delay}s` }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.15, type: "spring" }}
                >
                  {item.emoji}
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="absolute left-1/2 top-1/2 flex h-40 w-40 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-6xl backdrop-blur-lg shadow-2xl"
              >
                💸
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative z-10 space-y-2"
          >
            <h2 className="text-3xl font-extrabold leading-tight text-white xl:text-4xl">
              Split bills.
              <br />
              Settle instantly.
            </h2>
            <p className="max-w-sm text-white/80">
              SquadPay makes group expenses painless — log it once, everyone pays their share
              in one tap.
            </p>
          </motion.div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent-pink text-lg font-black text-white">
                S
              </div>
              <span className="text-xl font-extrabold text-white">SquadPay</span>
            </div>

            <div className="mb-7 flex rounded-xl border border-white/10 bg-white/5 p-1">
              {["login", "register"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`relative flex-1 rounded-lg py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    mode === m ? "text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  {mode === m && (
                    <motion.div
                      layoutId="auth-tab-pill"
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-brand-500 to-brand-700"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">
                    {m === "login" ? "Log In" : "Sign Up"}
                  </span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: isRegister ? 24 : -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isRegister ? -24 : 24 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {isRegister ? "Create your account" : "Welcome back"}
                  </h1>
                  <p className="mt-1 text-sm text-white/50">
                    {isRegister
                      ? "Start splitting expenses with your squad."
                      : "Log in to settle up with your squad."}
                  </p>
                </div>

                {isRegister && (
                  <Field label="Name" error={errors.name}>
                    <input
                      className={inputClass}
                      placeholder="Jordan Lee"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      autoComplete="name"
                    />
                  </Field>
                )}

                <Field label="Email" error={errors.email}>
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    autoComplete="email"
                  />
                </Field>

                <Field label="Password" error={errors.password}>
                  <input
                    type="password"
                    className={inputClass}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                  />
                </Field>

                {isRegister && (
                  <Field label="Phone (optional)" error={errors.phone}>
                    <input
                      className={inputClass}
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value.replace(/\D/g, ""))}
                      maxLength={10}
                      autoComplete="tel"
                    />
                  </Field>
                )}

                <Button type="submit" className="w-full" loading={loading} size="lg">
                  {isRegister ? "Create Account" : "Log In"}
                </Button>

                <p className="pt-1 text-center text-sm text-white/50">
                  {isRegister ? "Already have an account?" : "New to SquadPay?"}{" "}
                  <button
                    type="button"
                    onClick={() => setMode(isRegister ? "login" : "register")}
                    className="font-semibold text-brand-300 hover:text-brand-200 cursor-pointer"
                  >
                    {isRegister ? "Log in" : "Sign up"}
                  </button>
                </p>
              </motion.form>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
