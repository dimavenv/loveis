"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET, TOTAL_STICKERS } from "@/lib/constants";

export type ActionResult = { ok: true } | { ok: false; error: string };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Нужно войти в аккаунт.");
  return { supabase, user };
}

function isValidNumber(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= TOTAL_STICKERS;
}

/** Отмечает вкладыш как найденный (создаёт запись). */
export async function collectSticker(number: number): Promise<ActionResult> {
  if (!isValidNumber(number)) return { ok: false, error: "Неверный номер." };

  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("stickers")
      .insert({ user_id: user.id, number });

    // 23505 — вкладыш уже отмечен, для пользователя это не ошибка.
    if (error && error.code !== "23505") {
      return { ok: false, error: error.message };
    }

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

/** Убирает вкладыш из коллекции вместе с фотографией. */
export async function removeSticker(number: number): Promise<ActionResult> {
  if (!isValidNumber(number)) return { ok: false, error: "Неверный номер." };

  try {
    const { supabase, user } = await requireUser();

    const { data: existing } = await supabase
      .from("stickers")
      .select("photo_path")
      .eq("user_id", user.id)
      .eq("number", number)
      .maybeSingle();

    if (existing?.photo_path) {
      await supabase.storage.from(PHOTO_BUCKET).remove([existing.photo_path]);
    }

    const { error } = await supabase
      .from("stickers")
      .delete()
      .eq("user_id", user.id)
      .eq("number", number);

    if (error) return { ok: false, error: error.message };

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export type StickerPatch = {
  phrase?: string | null;
  note?: string | null;
  has_duplicate?: boolean;
  duplicate_count?: number;
  acquired_on?: string | null;
  photo_path?: string | null;
};

/** Обновляет поля вкладыша. Если записи ещё нет — создаёт её. */
export async function updateSticker(
  number: number,
  patch: StickerPatch,
): Promise<ActionResult> {
  if (!isValidNumber(number)) return { ok: false, error: "Неверный номер." };

  const clean: StickerPatch = {};
  if ("phrase" in patch) clean.phrase = patch.phrase?.trim() || null;
  if ("note" in patch) clean.note = patch.note?.trim() || null;
  if ("has_duplicate" in patch) clean.has_duplicate = Boolean(patch.has_duplicate);
  if ("duplicate_count" in patch) {
    clean.duplicate_count = Math.max(0, Math.trunc(patch.duplicate_count ?? 0));
  }
  if ("acquired_on" in patch) clean.acquired_on = patch.acquired_on || null;
  if ("photo_path" in patch) clean.photo_path = patch.photo_path || null;

  // Отметка о дубле и счётчик должны быть согласованы.
  if (clean.has_duplicate === false) clean.duplicate_count = 0;
  if (clean.duplicate_count !== undefined && clean.duplicate_count > 0) {
    clean.has_duplicate = true;
  }

  try {
    const { supabase, user } = await requireUser();

    const { error } = await supabase
      .from("stickers")
      .upsert(
        { user_id: user.id, number, ...clean },
        { onConflict: "user_id,number" },
      );

    if (error) return { ok: false, error: error.message };

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

/** Удаляет файл фотографии и ссылку на неё. */
export async function removePhoto(number: number): Promise<ActionResult> {
  if (!isValidNumber(number)) return { ok: false, error: "Неверный номер." };

  try {
    const { supabase, user } = await requireUser();

    const { data: existing } = await supabase
      .from("stickers")
      .select("photo_path")
      .eq("user_id", user.id)
      .eq("number", number)
      .maybeSingle();

    if (existing?.photo_path) {
      await supabase.storage.from(PHOTO_BUCKET).remove([existing.photo_path]);
    }

    const { error } = await supabase
      .from("stickers")
      .update({ photo_path: null })
      .eq("user_id", user.id)
      .eq("number", number);

    if (error) return { ok: false, error: error.message };

    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}
