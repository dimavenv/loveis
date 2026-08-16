import { redirect } from "next/navigation";

import { CollectionBoard } from "@/components/collection-board";
import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET, SIGNED_URL_TTL } from "@/lib/constants";
import type { Sticker } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export type StickerView = Sticker & { photo_url: string | null };

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("stickers")
    .select("*")
    .order("number", { ascending: true });

  if (error) {
    return (
      <main className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-lg font-bold" style={{ color: "var(--accent)" }}>
          Не получилось загрузить коллекцию
        </p>
        <p className="mt-2 text-sm" style={{ color: "var(--ink-soft)" }}>
          {error.message}
        </p>
      </main>
    );
  }

  const stickers: StickerView[] = await withPhotoUrls(supabase, data ?? []);

  return <CollectionBoard stickers={stickers} email={user.email ?? ""} />;
}

/** Бакет приватный, поэтому для каждой фотографии выпускаем подписанную ссылку. */
async function withPhotoUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  stickers: Sticker[],
): Promise<StickerView[]> {
  const paths = stickers
    .map((sticker) => sticker.photo_path)
    .filter((path): path is string => Boolean(path));

  if (paths.length === 0) {
    return stickers.map((sticker) => ({ ...sticker, photo_url: null }));
  }

  const { data: signed } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL);

  const urlByPath = new Map(
    (signed ?? [])
      .filter((item) => item.signedUrl && item.path)
      .map((item) => [item.path as string, item.signedUrl]),
  );

  return stickers.map((sticker) => ({
    ...sticker,
    photo_url: sticker.photo_path
      ? (urlByPath.get(sticker.photo_path) ?? null)
      : null,
  }));
}
