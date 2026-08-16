"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import type { StickerView } from "@/app/page";
import {
  collectSticker,
  removePhoto,
  removeSticker,
  updateSticker,
} from "@/app/actions";
import { createClient } from "@/lib/supabase/client";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_PHOTO_BYTES,
  PHOTO_BUCKET,
} from "@/lib/constants";
import {
  CameraIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  HeartIcon,
  TrashIcon,
} from "@/components/icons";

export function StickerModal({
  number,
  sticker,
  onClose,
}: {
  number: number;
  sticker: StickerView | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [phrase, setPhrase] = useState(sticker?.phrase ?? "");
  const [note, setNote] = useState(sticker?.note ?? "");
  const [acquiredOn, setAcquiredOn] = useState(sticker?.acquired_on ?? "");
  const [hasDuplicate, setHasDuplicate] = useState(sticker?.has_duplicate ?? false);
  const [duplicateCount, setDuplicateCount] = useState(
    sticker?.duplicate_count ?? 0,
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const collected = Boolean(sticker);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function run(label: string, task: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(label);
    setError(null);
    const result = await task();
    if (!result.ok) setError(result.error ?? "Что-то пошло не так.");
    else router.refresh();
    setBusy(null);
    return result.ok;
  }

  async function handleSave() {
    const ok = await run("save", () =>
      updateSticker(number, {
        phrase,
        note,
        acquired_on: acquiredOn || null,
        has_duplicate: hasDuplicate,
        duplicate_count: hasDuplicate ? Math.max(1, duplicateCount) : 0,
      }),
    );
    if (ok) onClose();
  }

  async function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError("Можно загрузить только картинку (JPEG, PNG, WebP или HEIC).");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("Фото больше 5 МБ — выберите файл поменьше.");
      return;
    }

    setBusy("photo");
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Сессия истекла — войдите заново.");
        return;
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/${number}-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      // Старый файл убираем только после успешной загрузки нового.
      const previous = sticker?.photo_path;
      const result = await updateSticker(number, { photo_path: path });

      if (!result.ok) {
        await supabase.storage.from(PHOTO_BUCKET).remove([path]);
        setError(result.error);
        return;
      }

      if (previous && previous !== path) {
        await supabase.storage.from(PHOTO_BUCKET).remove([previous]);
      }

      router.refresh();
    } catch (uploadError) {
      setError((uploadError as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 backdrop-blur-sm"
        style={{ background: "rgba(74,35,56,0.45)" }}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Вкладыш №${number}`}
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[32px] border-2 border-b-0 p-6 shadow-[var(--shadow-pop)] sm:inset-0 sm:my-auto sm:h-fit sm:rounded-[32px] sm:border-b-2"
        style={{ background: "var(--card)", borderColor: "var(--line)" }}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold"
              style={{
                background: collected
                  ? "linear-gradient(145deg,#ff8fab,#f2295b)"
                  : "var(--paper-2)",
                color: collected ? "#fff" : "var(--ink-soft)",
              }}
            >
              {number}
            </span>
            <div>
              <p
                className="text-xl leading-none"
                style={{ fontFamily: "var(--font-hand)", color: "var(--accent)" }}
              >
                Love&nbsp;is...
              </p>
              <p className="mt-1 text-xs font-bold" style={{ color: "var(--ink-soft)" }}>
                {collected ? "есть в коллекции" : "пока не найден"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-110"
            style={{ background: "var(--paper-2)", color: "var(--ink-soft)" }}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {!collected ? (
          <motion.button
            type="button"
            onClick={() => void run("collect", () => collectSticker(number))}
            disabled={busy !== null}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold text-white disabled:opacity-60"
            style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
          >
            <HeartIcon className="h-5 w-5" />
            {busy === "collect" ? "Добавляем..." : "У меня есть этот вкладыш!"}
          </motion.button>
        ) : (
          <div className="mb-5">
            {sticker?.photo_url ? (
              <div className="relative overflow-hidden rounded-2xl border-2" style={{ borderColor: "var(--line)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sticker.photo_url}
                  alt={`Фото вкладыша №${number}`}
                  className="max-h-72 w-full object-contain"
                  style={{ background: "var(--paper-2)" }}
                />
                <button
                  type="button"
                  onClick={() => run("photo", () => removePhoto(number))}
                  disabled={busy !== null}
                  aria-label="Удалить фото"
                  className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-110 disabled:opacity-60"
                  style={{ background: "rgba(74,35,56,0.75)" }}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={busy !== null}
                className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed py-8 transition-colors hover:border-[var(--accent)] disabled:opacity-60"
                style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
              >
                <CameraIcon className="h-8 w-8" />
                <span className="text-sm font-bold">
                  {busy === "photo" ? "Загружаем..." : "Добавить фото вкладыша"}
                </span>
                <span className="text-xs">JPEG, PNG или WebP, до 5 МБ</span>
              </button>
            )}

            <input
              ref={fileInput}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES.join(",")}
              onChange={handlePhoto}
              className="hidden"
            />

            {sticker?.photo_url && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={busy !== null}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-sm font-bold disabled:opacity-60"
                style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
              >
                <CameraIcon className="h-4 w-4" />
                {busy === "photo" ? "Загружаем..." : "Заменить фото"}
              </button>
            )}
          </div>
        )}

        {collected && (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Фраза с вкладыша</span>
              <textarea
                value={phrase}
                onChange={(event) => setPhrase(event.target.value)}
                rows={2}
                placeholder="...когда она смеётся над твоими шутками"
                className="w-full resize-none rounded-2xl border-2 px-4 py-3 text-base outline-none transition-colors focus:border-[var(--accent)]"
                style={{
                  background: "var(--paper)",
                  borderColor: "var(--line)",
                  color: "var(--ink)",
                }}
              />
            </label>

            <div
              className="rounded-2xl border-2 p-4"
              style={{
                borderColor: hasDuplicate ? "var(--success)" : "var(--line)",
                background: hasDuplicate ? "var(--success-surface)" : "var(--paper)",
              }}
            >
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-bold" style={{ color: hasDuplicate ? "var(--success-ink)" : "var(--ink)" }}>
                  <CopyIcon className="h-4 w-4" />
                  Есть дубль
                </span>
                <span className="relative inline-flex">
                  <input
                    type="checkbox"
                    checked={hasDuplicate}
                    onChange={(event) => {
                      setHasDuplicate(event.target.checked);
                      setDuplicateCount(event.target.checked ? Math.max(1, duplicateCount) : 0);
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className="block h-7 w-12 rounded-full transition-colors"
                    style={{ background: hasDuplicate ? "var(--success)" : "var(--line)" }}
                  />
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow"
                    style={{ left: hasDuplicate ? 22 : 2 }}
                  >
                    {hasDuplicate && <CheckIcon className="h-3 w-3" style={{ color: "var(--success)" }} />}
                  </motion.span>
                </span>
              </label>

              {hasDuplicate && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-3 flex items-center gap-3"
                >
                  <span className="text-sm font-semibold" style={{ color: "var(--success-ink)" }}>
                    Сколько лишних
                  </span>
                  <div className="flex items-center gap-2">
                    <StepButton
                      label="минус"
                      onClick={() => setDuplicateCount((value) => Math.max(1, value - 1))}
                    >
                      −
                    </StepButton>
                    <span className="w-8 text-center text-lg font-extrabold" style={{ color: "var(--success-ink)" }}>
                      {Math.max(1, duplicateCount)}
                    </span>
                    <StepButton
                      label="плюс"
                      onClick={() => setDuplicateCount((value) => Math.max(1, value) + 1)}
                    >
                      +
                    </StepButton>
                  </div>
                </motion.div>
              )}
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Заметка</span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="обменял у Кости"
                className="w-full rounded-2xl border-2 px-4 py-3 text-base outline-none transition-colors focus:border-[var(--accent)]"
                style={{
                  background: "var(--paper)",
                  borderColor: "var(--line)",
                  color: "var(--ink)",
                }}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Когда нашёл</span>
              <input
                type="date"
                value={acquiredOn}
                onChange={(event) => setAcquiredOn(event.target.value)}
                className="w-full rounded-2xl border-2 px-4 py-3 text-base outline-none transition-colors focus:border-[var(--accent)]"
                style={{
                  background: "var(--paper)",
                  borderColor: "var(--line)",
                  color: "var(--ink)",
                }}
              />
            </label>
          </div>
        )}

        {error && (
          <p
            className="mt-4 rounded-2xl px-4 py-3 text-sm font-semibold"
            style={{ background: "var(--danger-surface)", color: "var(--danger-ink)" }}
          >
            {error}
          </p>
        )}

        {collected && (
          <div className="mt-6 flex gap-3">
            <motion.button
              type="button"
              onClick={handleSave}
              disabled={busy !== null}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex-1 rounded-full py-3.5 text-base font-extrabold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(145deg,#ff8fab,#f2295b)" }}
            >
              {busy === "save" ? "Сохраняем..." : "Сохранить"}
            </motion.button>

            <button
              type="button"
              onClick={async () => {
                if (await run("remove", () => removeSticker(number))) onClose();
              }}
              disabled={busy !== null}
              aria-label="Убрать из коллекции"
              title="Убрать из коллекции"
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 transition-colors hover:bg-[var(--danger-surface)] disabled:opacity-60"
              style={{ borderColor: "var(--line)", color: "var(--danger-ink)" }}
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </motion.div>
    </>
  );
}

function StepButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-extrabold text-white transition-transform hover:scale-110"
      style={{ background: "var(--success)" }}
    >
      {children}
    </button>
  );
}
