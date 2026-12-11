-- Royal Telugu Wedding Invitation — Hardened Persistence, RLS & Private Storage Schema
-- Run this SQL inside your Supabase Project SQL Editor.

create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.wedding_invitations (
  slug text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_slug text not null default 'sangita-prathamesh-2027',
  guest_name text not null check (char_length(guest_name) between 2 and 100),
  attendees integer not null default 1 check (attendees > 0 and attendees <= 20),
  status text not null check (status in ('attending', 'not_attending')),
  message text check (char_length(coalesce(message, '')) <= 500),
  submitted_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.wedding_invitations enable row level security;
alter table public.wedding_rsvps enable row level security;

-- Drop existing policies so this script is safe to re-run
drop policy if exists "Authenticated owner can manage wedding invitation" on public.wedding_invitations;
drop policy if exists "Authenticated owner can view RSVPs" on public.wedding_rsvps;
drop policy if exists "Allowlisted admin can manage wedding invitation" on public.wedding_invitations;
drop policy if exists "Allowlisted admin can view RSVPs" on public.wedding_rsvps;
drop policy if exists "Public can read wedding invitation" on public.wedding_invitations;
drop policy if exists "Public can submit RSVPs" on public.wedding_rsvps;

-- Public guests can view the invitation without logging in
create policy "Public can read wedding invitation"
  on public.wedding_invitations
  for select
  using (true);

-- Only explicitly allowlisted owner emails in admin_users can write wedding details
create policy "Allowlisted admin can manage wedding invitation"
  on public.wedding_invitations
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
  with check (
    exists (
      select 1 from public.admin_users a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- Public guests can submit RSVPs (validated by check constraints; rate-limited in /api/public/rsvp)
create policy "Public can submit RSVPs"
  on public.wedding_rsvps
  for insert
  with check (
    char_length(guest_name) between 2 and 100
    and attendees between 1 and 20
  );

-- Only explicitly allowlisted owner emails can view RSVPs
create policy "Allowlisted admin can view RSVPs"
  on public.wedding_rsvps
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users a
      where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- Private bucket for uploaded wedding card originals (never public)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'private-wedding-cards',
  'private-wedding-cards',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do update set public = false;

-- Remember to insert your owner email after creating your Supabase user:
-- insert into public.admin_users (email) values ('owner@example.com') on conflict do nothing;
