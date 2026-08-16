"use client";

import { motion } from "framer-motion";

import type { StickerView } from "@/app/page";
import { CheckIcon, CopyIcon, HeartIcon, PlusIcon } from "@/components/icons";

export function StickerCard({
  number,
  sticker,
  index,
  onOpen,
  onQuickCollect,
}: {
  number: number;
  sticker: StickerView | null;
  index: number;
  onOpen: () => void;
  onQuickCollect: (number: number, origin: { x: number; y: number }) => void;
}) {
  const collected = Boolean(sticker);

  function handleQuickCollect(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    onQuickCollect(number, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.8, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 26,
        delay: Math.min(index * 0.012, 0.5),
      }}
      className="group relative"
    >
      <motion.button
        type="button"
        onClick={onOpen}
        whileHover={{ scale: 1.06, rotate: collected ? -1.5 : 0, y: -3 }}
        whileTap={{ scale: 0.94 }}
        aria-label={
          collected
            ? `Вкладыш №${number} — есть в коллекции`
            : `Вкладыш №${number} — пока нет`
        }
        className="paper-grain relative flex aspect-3/4 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-1.5 py-2 text-center"
        style={
          collected
            ? {
                background: "var(--card)",
                borderColor: "var(--accent)",
                boxShadow: "var(--shadow-sticker)",
              }
            : {
                background: "var(--ghost)",
                borderColor: "var(--line)",
                borderStyle: "dashed",
              }
        }
      >
        {sticker?.photo_url && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sticker.photo_url}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <span
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(74,35,56,0.82) 0%, rgba(74,35,56,0.15) 55%, transparent 100%)",
              }}
            />
          </>
        )}

        <span
          className="relative z-10 text-2xl font-extrabold leading-none sm:text-[28px]"
          style={{
            color: sticker?.photo_url
              ? "#fff"
              : collected
                ? "var(--accent)"
                : "var(--ink-soft)",
            opacity: collected ? 1 : 0.5,
          }}
        >
          {number}
        </span>

        {collected && !sticker?.photo_url && (
          <HeartIcon
            className="relative z-10 mt-1.5 h-4 w-4"
            style={{ color: "var(--accent)", opacity: 0.75 }}
          />
        )}

        {sticker?.phrase && (
          <span
            className="relative z-10 mt-1 line-clamp-2 px-0.5 text-[10px] font-semibold leading-tight"
            style={{ color: sticker.photo_url ? "#fff" : "var(--ink-soft)" }}
          >
            {sticker.phrase}
          </span>
        )}

        {sticker?.has_duplicate && (
          <span
            className="absolute right-1 top-1 z-10 flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold text-white"
            style={{ background: "var(--success)" }}
            title={`Есть дубль${sticker.duplicate_count > 1 ? ` ×${sticker.duplicate_count}` : ""}`}
          >
            <CopyIcon className="h-2.5 w-2.5" />
            {sticker.duplicate_count > 1 ? sticker.duplicate_count : ""}
          </span>
        )}

        {collected && (
          <span
            className="absolute left-1 top-1 z-10 flex h-4 w-4 items-center justify-center rounded-full text-white"
            style={{ background: "var(--accent)" }}
          >
            <CheckIcon className="h-2.5 w-2.5" />
          </span>
        )}

      </motion.button>

      {/* Кнопка-сосед, а не вложенная: <button> внутри <button> недопустим. */}
      {!collected && (
        <motion.button
          type="button"
          onClick={handleQuickCollect}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          aria-label={`Отметить вкладыш №${number} как найденный`}
          className="absolute bottom-1 right-1 z-20 flex h-6 w-6 items-center justify-center rounded-full text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
        >
          <PlusIcon className="h-3.5 w-3.5" />
        </motion.button>
      )}
    </motion.li>
  );
}
