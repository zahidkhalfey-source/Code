-- Tabs: database schema for Supabase.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

-- Server-side change time in ms. Clients pull rows changed after the last value they saw,
-- so a phone with a wrong clock can't hide its changes from others.
create or replace function public.now_ms() returns bigint
language sql stable as $$ select (extract(epoch from clock_timestamp()) * 1000)::bigint $$;

create table if not exists public.lists (
  id uuid primary key,
  title text not null,
  color text not null default '#E5484D',
  sort text not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  shared boolean not null default false,
  updated_at bigint not null,
  deleted_at bigint,
  server_at bigint not null default public.now_ms()
);

create table if not exists public.list_members (
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  display_name text not null default '',
  primary key (list_id, user_id)
);

create table if not exists public.sections (
  id uuid primary key,
  list_id uuid not null references public.lists (id) on delete cascade,
  title text not null,
  sort text not null,
  updated_at bigint not null,
  deleted_at bigint,
  server_at bigint not null default public.now_ms()
);

create table if not exists public.items (
  id uuid primary key,
  list_id uuid not null references public.lists (id) on delete cascade,
  section_id uuid,
  parent_id uuid,
  text text not null,
  notes text not null default '',
  done boolean not null default false,
  done_at bigint,
  priority smallint not null default 0,
  flagged boolean not null default false,
  due_at bigint,
  all_day boolean not null default false,
  repeat jsonb,
  location jsonb,
  assignee_id uuid,
  created_by text not null,
  sort text not null,
  updated_at bigint not null,
  deleted_at bigint,
  server_at bigint not null default public.now_ms()
);

create table if not exists public.invites (
  code text primary key,
  list_id uuid not null references public.lists (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists items_list_server_at on public.items (list_id, server_at);
create index if not exists sections_list_server_at on public.sections (list_id, server_at);
create index if not exists lists_server_at on public.lists (server_at);

-- Last write wins: ignore an update older than the stored row; stamp server time.
create or replace function public.lww_stamp() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;
  end if;
  new.server_at := public.now_ms();
  return new;
end $$;

drop trigger if exists lists_lww on public.lists;
create trigger lists_lww before insert or update on public.lists for each row execute function public.lww_stamp();
drop trigger if exists sections_lww on public.sections;
create trigger sections_lww before insert or update on public.sections for each row execute function public.lww_stamp();
drop trigger if exists items_lww on public.items;
create trigger items_lww before insert or update on public.items for each row execute function public.lww_stamp();

create or replace function public.member_name(uid uuid) returns text
language sql stable security definer set search_path = public, auth as $$
  select coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1), 'Member')
  from auth.users u where u.id = uid
$$;

-- The creator of a list becomes its owner member.
create or replace function public.add_owner_member() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.list_members (list_id, user_id, role, display_name)
  values (new.id, new.owner_id, 'owner', public.member_name(new.owner_id))
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists lists_owner_member on public.lists;
create trigger lists_owner_member after insert on public.lists for each row execute function public.add_owner_member();

create or replace function public.is_member(lid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.list_members m where m.list_id = lid and m.user_id = auth.uid())
$$;

-- Row level security: you only ever see lists you belong to.
alter table public.lists enable row level security;
alter table public.list_members enable row level security;
alter table public.sections enable row level security;
alter table public.items enable row level security;
alter table public.invites enable row level security;

drop policy if exists lists_select on public.lists;
create policy lists_select on public.lists for select using (owner_id = auth.uid() or public.is_member(id));
drop policy if exists lists_insert on public.lists;
create policy lists_insert on public.lists for insert with check (owner_id = auth.uid());
drop policy if exists lists_update on public.lists;
create policy lists_update on public.lists for update using (public.is_member(id));

drop policy if exists members_select on public.list_members;
create policy members_select on public.list_members for select using (public.is_member(list_id));
drop policy if exists members_delete on public.list_members;
create policy members_delete on public.list_members for delete using (
  user_id = auth.uid()
  or exists (select 1 from public.lists l where l.id = list_id and l.owner_id = auth.uid())
);

drop policy if exists sections_all on public.sections;
create policy sections_all on public.sections for all using (public.is_member(list_id)) with check (public.is_member(list_id));
drop policy if exists items_all on public.items;
create policy items_all on public.items for all using (public.is_member(list_id)) with check (public.is_member(list_id));

drop policy if exists invites_insert on public.invites;
create policy invites_insert on public.invites for insert with check (created_by = auth.uid() and public.is_member(list_id));
drop policy if exists invites_select on public.invites;
create policy invites_select on public.invites for select using (public.is_member(list_id));

-- Join a list with an invite code. Returns the list id.
create or replace function public.accept_invite(invite_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare lid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select list_id into lid from public.invites where code = upper(trim(invite_code));
  if lid is null then raise exception 'That invite code is not valid'; end if;
  insert into public.list_members (list_id, user_id, role, display_name)
  values (lid, auth.uid(), 'editor', public.member_name(auth.uid()))
  on conflict do nothing;
  update public.lists set shared = true, updated_at = public.now_ms() where id = lid;
  return lid;
end $$;

grant execute on function public.accept_invite(text) to authenticated;

-- Live updates.
do $$ begin
  alter publication supabase_realtime add table public.lists, public.sections, public.items, public.list_members;
exception when duplicate_object then null; end $$;
