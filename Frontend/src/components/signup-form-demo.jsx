"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

/* ─── BottomGradient — kept for compatibility, styled to accent ─ */
export const BottomGradient = () => (
  <>
    <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-[#cc785c]/60 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
    <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-[#cc785c]/40 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
  </>
);

/* ─── LabelInputContainer — kept for compatibility ──────────── */
export const LabelInputContainer = ({ children, className }) => (
  <div className={cn("flex w-full flex-col space-y-1.5", className)}>
    {children}
  </div>
);

/* ─── Shared field styles ────────────────────────────────────── */
const fieldClass =
  "w-full rounded-lg border border-[#2e2e2e] bg-[#212121] px-3 py-2.5 text-[14px] text-[#ece9e4] placeholder:text-[#4a4744] outline-none transition-colors focus:border-[#cc785c]/60 focus:bg-[#1e1e1e]";

const labelClass = "block text-[12px] font-medium text-[#a09890]";

/* ─── Default export — demo form ────────────────────────────── */
export default function SignupFormDemo() {
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted");
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1a1a1a]">
      <div className="w-full max-w-md px-4">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#cc785c]">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="text-center">
            <h2 className="text-[22px] font-semibold tracking-tight text-[#ece9e4]">
              Create an account
            </h2>
            <p className="mt-1 text-[13px] text-[#7a7370]">
              Get started with Promptix today
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#2a2a2a] bg-[#171717] px-6 py-7">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* First + Last name row */}
            <div className="flex gap-3">
              <LabelInputContainer>
                <label htmlFor="firstname" className={labelClass}>First name</label>
                <input id="firstname" placeholder="Tyler" type="text" className={fieldClass} />
              </LabelInputContainer>
              <LabelInputContainer>
                <label htmlFor="lastname" className={labelClass}>Last name</label>
                <input id="lastname" placeholder="Durden" type="text" className={fieldClass} />
              </LabelInputContainer>
            </div>

            {/* Email */}
            <LabelInputContainer>
              <label htmlFor="email" className={labelClass}>Email address</label>
              <input id="email" placeholder="projectmayhem@fc.com" type="email" className={fieldClass} />
            </LabelInputContainer>

            {/* Password */}
            <LabelInputContainer>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" placeholder="••••••••" type="password" className={fieldClass} />
            </LabelInputContainer>

            {/* Confirm password */}
            <LabelInputContainer>
              <label htmlFor="confirmpassword" className={labelClass}>Confirm password</label>
              <input id="confirmpassword" placeholder="••••••••" type="password" className={fieldClass} />
            </LabelInputContainer>

            {/* Submit */}
            <button
              type="submit"
              className="group/btn relative mt-2 w-full rounded-lg bg-[#cc785c] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#b86b51]"
            >
              Create account
              <BottomGradient />
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#2a2a2a]" />
            <span className="text-[11px] text-[#4a4744]">or continue with</span>
            <div className="h-px flex-1 bg-[#2a2a2a]" />
          </div>

          {/* OAuth buttons */}
          <div className="space-y-2.5">
            <OAuthButton label="GitHub">
              {/* GitHub icon inline SVG */}
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current text-[#ece9e4]" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
            </OAuthButton>
            <OAuthButton label="Google">
              {/* Google icon inline SVG */}
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
              </svg>
            </OAuthButton>
          </div>

          {/* Sign in link */}
          <p className="mt-5 text-center text-[13px] text-[#7a7370]">
            Already have an account?{" "}
            <a href="#" className="font-medium text-[#cc785c] hover:text-[#d98b6c] transition-colors">
              Sign in
            </a>
          </p>
        </div>

        <p className="mt-5 text-center text-[11px] text-[#4a4744]">
          Powered by Gemini · Promptix
        </p>
      </div>
    </div>
  );
}

/* ─── OAuth button helper ─────────────────────────────────────── */
function OAuthButton({ children, label }) {
  return (
    <button
      type="button"
      className="group/btn relative flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#2e2e2e] bg-[#212121] py-2.5 text-[13px] font-medium text-[#d4cfc9] transition-colors hover:border-[#3a3a3a] hover:bg-[#252525]"
    >
      {children}
      {label}
      <BottomGradient />
    </button>
  );
}
