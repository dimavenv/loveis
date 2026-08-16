"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { signIn, signUp, type AuthState } from "@/app/login/actions";

type Mode = "signin" | "signup";

export function LoginForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const searchParams = useSearchParams();
  const confirmFailed = searchParams.get("error") === "confirm";

  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    null,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="rounded-[28px] border-2 p-7 shadow-[var(--shadow-sticker)]"
      style={{ background: "var(--card)", borderColor: "var(--line)" }}
    >
      <div
        className="mb-6 grid grid-cols-2 gap-1 rounded-full p-1"
        style={{ background: "var(--paper-2)" }}
      >
        {(
          [
            ["signin", "Вход"],
            ["signup", "Регистрация"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            className="relative rounded-full px-4 py-2 text-sm font-bold transition-colors"
            style={{ color: mode === value ? "#fff" : "var(--ink-soft)" }}
          >
            {mode === value && (
              <motion.span
                layoutId="auth-tab"
                className="absolute inset-0 rounded-full"
                style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <span className="relative z-10">{label}</span>
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-4">
        <Field
          label="Почта"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="brother@example.com"
          required
        />
        <Field
          label="Пароль"
          name="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          placeholder="••••••••"
          minLength={mode === "signup" ? 8 : undefined}
          hint={mode === "signup" ? "минимум 8 символов" : undefined}
          required
        />

        <AnimatePresence mode="wait">
          {(state?.error || state?.message || confirmFailed) && (
            <motion.p
              key={state?.error ?? state?.message ?? "confirm"}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl px-4 py-3 text-sm font-semibold"
              style={
                state?.message
                  ? { background: "var(--success-surface)", color: "var(--success-ink)" }
                  : { background: "var(--danger-surface)", color: "var(--danger-ink)" }
              }
            >
              {state?.error ??
                state?.message ??
                "Ссылка подтверждения не сработала — попробуйте войти заново."}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={pending}
          whileHover={{ scale: pending ? 1 : 1.02 }}
          whileTap={{ scale: pending ? 1 : 0.97 }}
          className="w-full rounded-full py-3.5 text-base font-extrabold text-white shadow-[var(--shadow-sticker)] disabled:opacity-60"
          style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
        >
          {pending
            ? "Секундочку..."
            : mode === "signin"
              ? "Войти"
              : "Создать коллекцию"}
        </motion.button>
      </form>
    </motion.div>
  );
}

function Field({
  label,
  hint,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span
        className="mb-1.5 flex items-baseline gap-2 text-sm font-bold"
        style={{ color: "var(--ink)" }}
      >
        {label}
        {hint && (
          <span className="text-xs font-medium" style={{ color: "var(--ink-soft)" }}>
            {hint}
          </span>
        )}
      </span>
      <input
        {...props}
        className="w-full rounded-2xl border-2 px-4 py-3 text-base outline-none transition-all focus:border-[var(--accent)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
        style={{
          background: "var(--paper)",
          borderColor: "var(--line)",
          color: "var(--ink)",
        }}
      />
    </label>
  );
}
