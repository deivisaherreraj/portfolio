-- Professional experience timeline for the portfolio site.
-- Texts are stored per language (es/en) because the site is bilingual.

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  company text not null,
  role_es text not null,
  role_en text not null,
  period_es text not null,
  period_en text not null,
  description_es text not null,
  description_en text not null,
  technologies text[] not null default '{}'::text[],
  order_index integer not null default 0,
  is_published boolean not null default false,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create index if not exists experience_site_order_idx
  on public.experience (site_id, order_index);

drop trigger if exists experience_set_updated_at on public.experience;
create trigger experience_set_updated_at
  before update on public.experience
  for each row execute function public.set_updated_at();

alter table public.experience enable row level security;

-- Default privileges in this schema grant every privilege to anon and authenticated.
-- Visitors only need to read, so keep SELECT and nothing else.
revoke all on table public.experience from anon, authenticated;
grant select on table public.experience to anon, authenticated;

drop policy if exists "Public read published experience" on public.experience;
create policy "Public read published experience"
  on public.experience
  for select
  to anon, authenticated
  using (is_published = true);
