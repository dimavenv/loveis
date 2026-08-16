/** В серии ровно 100 вкладышей. */
export const TOTAL_STICKERS = 100;

/** Приватный бакет Supabase Storage с фотографиями. */
export const PHOTO_BUCKET = "sticker-photos";

/** Ссылка на фото живёт час — страница всё равно перерисовывается чаще. */
export const SIGNED_URL_TTL = 60 * 60;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];
