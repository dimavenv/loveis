-- Коллекция вкладышей Love is... (одна серия, номера 1..100)

create table public.stickers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  number integer not null check (number between 1 and 100),
  phrase text,
  note text,
  has_duplicate boolean not null default false,
  duplicate_count integer not null default 0 check (duplicate_count >= 0),
  photo_path text,
  acquired_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, number)
);

create index stickers_user_id_number_idx on public.stickers (user_id, number);

alter table public.stickers enable row level security;

create policy "Владелец видит свои вкладыши"
  on public.stickers for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Владелец добавляет свои вкладыши"
  on public.stickers for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Владелец меняет свои вкладыши"
  on public.stickers for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Владелец удаляет свои вкладыши"
  on public.stickers for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- updated_at держим в актуальном состоянии
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger stickers_touch_updated_at
  before update on public.stickers
  for each row execute function public.touch_updated_at();
