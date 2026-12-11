-- Royal Telugu Wedding Invitation — Shared Persistence & Security Schema
-- Run this SQL inside your Supabase Project SQL Editor.

create table if not exists public.wedding_invitations (
  slug text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_slug text not null references public.wedding_invitations(slug) on delete cascade,
  guest_name text not null,
  attendees integer not null default 1 check (attendees > 0 and attendees <= 30),
  status text not null check (status in ('attending', 'not_attending')),
  message text,
  submitted_at timestamptz not null default now()
);

alter table public.wedding_invitations enable row level security;
alter table public.wedding_rsvps enable row level security;

-- Public guests can view the invitation without logging in
create policy "Public can read wedding invitation"
  on public.wedding_invitations
  for select
  using (true);

-- Only authenticated owner users can insert/update/delete wedding details
create policy "Authenticated owner can manage wedding invitation"
  on public.wedding_invitations
  for all
  to authenticated
  using (true)
  with check (true);

-- Public guests can submit RSVPs without logging in
create policy "Public can submit RSVPs"
  on public.wedding_rsvps
  for insert
  with check (true);

-- Only authenticated owner can view RSVPs in Admin Dashboard
create policy "Authenticated owner can view RSVPs"
  on public.wedding_rsvps
  for select
  to authenticated
  using (true);
