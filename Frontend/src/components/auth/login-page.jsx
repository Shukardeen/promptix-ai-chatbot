import React from "react";
import { useForm } from "react-hook-form";
import { Sparkles } from "lucide-react";

export function LoginPage({ onLogin }) {
  const [mode, setMode] = React.useState("login"); // "login" | "signup"

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
    clearErrors,
  } = useForm({
    defaultValues: { username: "", email: "", password: "" },
  });

  const onSubmit = async (values) => {
    clearErrors();
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: values.email, password: values.password }
          : { username: values.username, email: values.email, password: values.password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const contentType = res.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || data?.message || "Authentication failed");
        }
        throw new Error((await res.text().catch(() => "")) || "Authentication failed");
      }

      const data = await res.json();
      onLogin?.(data.user);
    } catch (err) {
      let message = err?.message || "Authentication failed";
      if (typeof message === "string" && message.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(message);
          if (typeof parsed?.error === "string") message = parsed.error;
        } catch { /* ignore */ }
      }

      if (mode === "login") {
        setError("password", { type: "server", message });
        return;
      }
      if (message.toLowerCase().includes("username already in use")) {
        setError("username", { type: "server", message }); return;
      }
      if (message.toLowerCase().includes("email already in use")) {
        setError("email", { type: "server", message }); return;
      }
      if (message.toLowerCase().includes("username and email already in use")) {
        setError("username", { type: "server", message });
        setError("email", { type: "server", message }); return;
      }
      setError("email", { type: "server", message });
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#1a1a1a]">
      <div className="w-full max-w-sm px-4">

        {/* Logo mark */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#cc785c]">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-[22px] font-semibold tracking-tight text-[#ece9e4]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-1 text-[13px] text-[#7a7370]">
              {mode === "login"
                ? "Sign in to continue to Promptix"
                : "Get started with Promptix today"}
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#2a2a2a] bg-[#171717] px-6 py-7">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Username — signup only */}
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label htmlFor="username" className="block text-[12px] font-medium text-[#a09890]">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  placeholder="your_username"
                  autoComplete="username"
                  {...register("username", {
                    validate: (v) => {
                      if (mode !== "signup") return true;
                      if (!v?.trim()) return "Username is required";
                      if (v.trim().length < 3) return "At least 3 characters";
                      if (v.trim().length > 30) return "At most 30 characters";
                      if (!/^[a-zA-Z0-9_]+$/.test(v.trim()))
                        return "Letters, numbers, and underscores only";
                      return true;
                    },
                  })}
                  className="w-full rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-2.5 text-[14px] text-[#ece9e4] placeholder:text-[#4a4744] outline-none transition-colors focus:border-[#cc785c]/60 focus:bg-[#1e1e1e]"
                />
                {errors.username?.message && (
                  <p className="text-[11px] text-red-400">{errors.username.message}</p>
                )}
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[12px] font-medium text-[#a09890]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email format" },
                })}
                className="w-full rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-2.5 text-[14px] text-[#ece9e4] placeholder:text-[#4a4744] outline-none transition-colors focus:border-[#cc785c]/60 focus:bg-[#1e1e1e]"
              />
              {errors.email?.message && (
                <p className="text-[11px] text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-[12px] font-medium text-[#a09890]">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "At least 6 characters" },
                })}
                className="w-full rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-2.5 text-[14px] text-[#ece9e4] placeholder:text-[#4a4744] outline-none transition-colors focus:border-[#cc785c]/60 focus:bg-[#1e1e1e]"
              />
              {errors.password?.message && (
                <p className="text-[11px] text-red-400">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-lg bg-[#cc785c] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#b86b51] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? mode === "login" ? "Signing in…" : "Creating account…"
                : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#2a2a2a]" />
            <span className="text-[11px] text-[#4a4744]">or</span>
            <div className="h-px flex-1 bg-[#2a2a2a]" />
          </div>

          {/* Toggle */}
          <p className="text-center text-[13px] text-[#7a7370]">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-[#cc785c] hover:text-[#d98b6c] transition-colors"
                  onClick={() => { setMode("signup"); clearErrors(); reset({ username: "", email: "", password: "" }); }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-[#cc785c] hover:text-[#d98b6c] transition-colors"
                  onClick={() => { setMode("login"); clearErrors(); reset({ username: "", email: "", password: "" }); }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        {/* Footer note */}
        <p className="mt-5 text-center text-[11px] text-[#4a4744]">
          Powered by Gemini · Promptix
        </p>
      </div>
    </div>
  );
}
