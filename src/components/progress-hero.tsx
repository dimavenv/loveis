"use client";

import { motion } from "framer-motion";

export function ProgressHero({
  have,
  missing,
  duplicates,
  spare,
  total,
}: {
  have: number;
  missing: number;
  duplicates: number;
  spare: number;
  total: number;
}) {
  const percent = Math.round((have / total) * 100);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 24 }}
      className="flex flex-col items-center gap-6 rounded-[30px] border-2 p-6 shadow-[var(--shadow-sticker)] sm:flex-row sm:gap-8 sm:p-7"
      style={{ background: "var(--card)", borderColor: "var(--line)" }}
    >
      <div className="relative shrink-0">
        <svg width="132" height="132" viewBox="0 0 132 132" className="-rotate-90">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="var(--track)"
            strokeWidth="13"
          />
          <motion.circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="url(#progress-gradient)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - have / total) }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          />
          <defs>
            <linearGradient id="progress-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff8fab" />
              <stop offset="100%" stopColor="#f2295b" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={have}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
            className="text-3xl font-extrabold leading-none"
            style={{ color: "var(--accent)" }}
          >
            {have}
          </motion.span>
          <span className="text-xs font-bold" style={{ color: "var(--ink-soft)" }}>
            из {total}
          </span>
        </div>
      </div>

      <div className="w-full">
        <p
          className="text-center text-xl sm:text-left sm:text-2xl"
          style={{ fontFamily: "var(--font-hand)", color: "var(--ink)" }}
        >
          {percent === 100
            ? "...полная коллекция!"
            : percent >= 50
              ? "...собрать больше половины"
              : "...искать каждый вкладыш"}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <Stat label="собрано" value={have} tone="var(--accent)" />
          <Stat label="осталось" value={missing} tone="var(--ink-soft)" />
          <Stat
            label={spare === 1 ? "дубль" : "дублей"}
            value={spare}
            tone="var(--success)"
            caption={duplicates > 0 ? `на ${duplicates} номерах` : undefined}
          />
        </div>
      </div>
    </motion.section>
  );
}

function Stat({
  label,
  value,
  tone,
  caption,
}: {
  label: string;
  value: number;
  tone: string;
  caption?: string;
}) {
  return (
    <div
      className="rounded-2xl px-3 py-2.5 text-center"
      style={{ background: "var(--paper-2)" }}
    >
      <motion.p
        key={value}
        initial={{ y: -8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-xl font-extrabold leading-tight"
        style={{ color: tone }}
      >
        {value}
      </motion.p>
      <p className="text-[11px] font-bold" style={{ color: "var(--ink-soft)" }}>
        {label}
      </p>
      {caption && (
        <p className="text-[10px]" style={{ color: "var(--ink-soft)" }}>
          {caption}
        </p>
      )}
    </div>
  );
}
