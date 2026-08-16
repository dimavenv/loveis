-- Приватный бакет для фотографий вкладышей.
-- Путь файла: <user_id>/<number>-<timestamp>.<ext>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'sticker-photos',
  'sticker-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do nothing;

create policy "Владелец смотрит свои фото"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'sticker-photos'
    and (select auth.uid()::text) = (storage.foldername(name))[1]
  );

create policy "Владелец загружает свои фото"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'sticker-photos'
    and (select auth.uid()::text) = (storage.foldername(name))[1]
  );

create policy "Владелец обновляет свои фото"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'sticker-photos'
    and (select auth.uid()::text) = (storage.foldername(name))[1]
  );

create policy "Владелец удаляет свои фото"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'sticker-photos'
    and (select auth.uid()::text) = (storage.foldername(name))[1]
  );
