import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";
import { HeartIcon } from "@/components/icons";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div
            className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full text-white animate-heartbeat"
            style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
          >
            <HeartIcon className="h-11 w-11" />
          </div>
          <h1
            className="text-4xl leading-tight"
            style={{ fontFamily: "var(--font-hand)", color: "var(--accent)" }}
          >
            Love&nbsp;is...
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--ink-soft)" }}>
            коллекция вкладышей — 100 номеров в одной серии
          </p>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
