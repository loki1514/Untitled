"use client";

import { useActionState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { login, type LoginState } from "@/lib/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <Field name="email" type="email" label="Email" autoComplete="email" />
      <Field name="password" type="password" label="Password" autoComplete="current-password" />
      <AnimatePresence>
        {state?.error && (
          <motion.p
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[0.9rem] text-[#b4262b]"
            role="alert"
          >
            {state.error}
          </motion.p>
        )}
      </AnimatePresence>
      <button disabled={pending} className="btn btn-primary mt-2 w-full justify-center disabled:opacity-70">
        {pending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        ) : (
          <>
            Enter <span className="arrow">→</span>
          </>
        )}
      </button>
    </form>
  );
}

function Field({ name, type, label, autoComplete }: { name: string; type: string; label: string; autoComplete: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.85rem] text-ink-2">{label}</span>
      <input
        name={name}
        type={type}
        required
        autoComplete={autoComplete}
        className="h-12 w-full rounded-[10px] border border-white/70 bg-white/70 px-4 text-[1rem] text-ink shadow-[inset_0_1px_2px_rgba(11,21,48,.06)] outline-none transition-all duration-300 placeholder:text-mute focus:border-[var(--gold)] focus:bg-white focus:shadow-[0_0_0_4px_rgba(227,164,43,.18)]"
      />
    </label>
  );
}
