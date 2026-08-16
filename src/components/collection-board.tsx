"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import type { StickerView } from "@/app/page";
import { collectSticker } from "@/app/actions";
import { signOut } from "@/app/login/actions";
import { TOTAL_STICKERS } from "@/lib/constants";
import { HeartBurst } from "@/components/heart-burst";
import { ProgressHero } from "@/components/progress-hero";
import { StickerCard } from "@/components/sticker-card";
import { StickerModal } from "@/components/sticker-modal";
import { HeartIcon, LogoutIcon } from "@/components/icons";

export type Filter = "all" | "have" | "missing" | "duplicates";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "have", label: "Есть" },
  { value: "missing", label: "Нет" },
  { value: "duplicates", label: "С дублем" },
];

export function CollectionBoard({
  stickers,
  email,
}: {
  stickers: StickerView[];
  email: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [openNumber, setOpenNumber] = useState<number | null>(null);
  const [burstAt, setBurstAt] = useState<{ x: number; y: number; id: number } | null>(
    null,
  );
  const [, startTransition] = useTransition();

  const byNumber = useMemo(() => {
    const map = new Map<number, StickerView>();
    for (const sticker of stickers) map.set(sticker.number, sticker);
    return map;
  }, [stickers]);

  const stats = useMemo(() => {
    const have = stickers.length;
    const duplicates = stickers.filter((s) => s.has_duplicate).length;
    const spare = stickers.reduce(
      (sum, s) => sum + (s.has_duplicate ? Math.max(1, s.duplicate_count) : 0),
      0,
    );
    return { have, duplicates, spare, missing: TOTAL_STICKERS - have };
  }, [stickers]);

  const numbers = useMemo(() => {
    const all = Array.from({ length: TOTAL_STICKERS }, (_, i) => i + 1);
    switch (filter) {
      case "have":
        return all.filter((n) => byNumber.has(n));
      case "missing":
        return all.filter((n) => !byNumber.has(n));
      case "duplicates":
        return all.filter((n) => byNumber.get(n)?.has_duplicate);
      default:
        return all;
    }
  }, [filter, byNumber]);

  function handleQuickCollect(number: number, origin: { x: number; y: number }) {
    setBurstAt({ ...origin, id: Date.now() });
    startTransition(async () => {
      await collectSticker(number);
      router.refresh();
    });
  }

  const openSticker = openNumber === null ? null : (byNumber.get(openNumber) ?? null);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full text-white animate-heartbeat"
            style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
          >
            <HeartIcon className="h-6 w-6" />
          </span>
          <div>
            <h1
              className="text-2xl leading-none sm:text-3xl"
              style={{ fontFamily: "var(--font-hand)", color: "var(--accent)" }}
            >
              Love&nbsp;is...
            </h1>
            <p className="mt-1 text-xs" style={{ color: "var(--ink-soft)" }}>
              {email}
            </p>
          </div>
        </div>

        <form action={signOut}>
          <button
            type="submit"
            title="Выйти"
            aria-label="Выйти"
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform hover:scale-110"
            style={{
              borderColor: "var(--line)",
              color: "var(--ink-soft)",
              background: "var(--card)",
            }}
          >
            <LogoutIcon className="h-5 w-5" />
          </button>
        </form>
      </header>

      <ProgressHero {...stats} total={TOTAL_STICKERS} />

      <div className="mb-5 mt-7 flex flex-wrap gap-2">
        {FILTERS.map(({ value, label }) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className="relative rounded-full px-4 py-2 text-sm font-bold transition-colors"
              style={{
                color: active ? "#fff" : "var(--ink-soft)",
                background: active ? undefined : "var(--card)",
                border: `2px solid ${active ? "transparent" : "var(--line)"}`,
              }}
            >
              {active && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      <motion.ul
        layout
        className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3 lg:grid-cols-8"
      >
        <AnimatePresence mode="popLayout">
          {numbers.map((number, index) => (
            <StickerCard
              key={number}
              number={number}
              sticker={byNumber.get(number) ?? null}
              index={index}
              onOpen={() => setOpenNumber(number)}
              onQuickCollect={handleQuickCollect}
            />
          ))}
        </AnimatePresence>
      </motion.ul>

      {numbers.length === 0 && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="py-16 text-center text-sm font-semibold"
          style={{ color: "var(--ink-soft)" }}
        >
          {filter === "duplicates"
            ? "Дублей пока нет — но они обязательно появятся."
            : filter === "missing"
              ? "Вся серия собрана! 🎉"
              : "Пока пусто."}
        </motion.p>
      )}

      <AnimatePresence>
        {openNumber !== null && (
          <StickerModal
            number={openNumber}
            sticker={openSticker}
            onClose={() => setOpenNumber(null)}
          />
        )}
      </AnimatePresence>

      {burstAt && (
        <HeartBurst
          key={burstAt.id}
          x={burstAt.x}
          y={burstAt.y}
          onDone={() => setBurstAt(null)}
        />
      )}
    </main>
  );
}
