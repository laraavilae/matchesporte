-- MatchEsporte - schema inicial para Supabase (PostgreSQL).
-- Execute no SQL Editor do projeto Supabase.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Atleta' check (char_length(display_name) <= 100),
  account_type text not null default 'athlete'
    check (account_type in ('athlete', 'club', 'scout')),
  sport text,
  position text,
  city text,
  bio text check (char_length(bio) <= 500),
  height_cm smallint check (height_cm is null or height_cm between 50 and 300),
  avatar_path text,
  is_listed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Dados pessoais não devem ser expostos no diretório de atletas.
create table if not exists public.private_profiles (
  user_id uuid primary key references public.profiles (user_id) on delete cascade,
  phone text,
  address text,
  birth_date date check (birth_date is null or birth_date <= current_date),
  cpf text unique check (cpf is null or cpf ~ '^[0-9]{11}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles (user_id) on delete cascade,
  name text not null check (char_length(name) between 1 and 150),
  description text,
  sport text,
  city text,
  badge_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Dados de contato e endereço da equipe ficam separados do diretório público.
create table if not exists public.team_private_details (
  team_id uuid primary key references public.teams (id) on delete cascade,
  responsible_name text not null check (char_length(responsible_name) between 1 and 150),
  responsible_phone text not null check (char_length(responsible_phone) between 1 and 30),
  responsible_email text not null check (char_length(responsible_email) between 1 and 320),
  address text not null check (char_length(address) between 1 and 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 150),
  description text,
  sport text,
  position text,
  status text not null default 'open' check (status in ('open', 'closed')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_user_id uuid not null references public.profiles (user_id) on delete cascade,
  recipient_user_id uuid not null references public.profiles (user_id) on delete cascade,
  sport text,
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_user_id <> recipient_user_id)
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 150),
  email text not null check (char_length(email) <= 320),
  subject text not null check (subject in ('duvida', 'parceria', 'imprensa', 'outro')),
  message text not null check (char_length(message) between 1 and 10000),
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 150),
  email text not null check (char_length(email) <= 320),
  description text not null check (char_length(description) between 1 and 10000),
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists teams_owner_user_id_idx
  on public.teams (owner_user_id);
create index if not exists opportunities_team_status_idx
  on public.opportunities (team_id, status);
create index if not exists connection_requests_sender_created_at_idx
  on public.connection_requests (sender_user_id, created_at desc);
create index if not exists connection_requests_recipient_created_at_idx
  on public.connection_requests (recipient_user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists private_profiles_set_updated_at on public.private_profiles;
create trigger private_profiles_set_updated_at
before update on public.private_profiles
for each row execute function public.set_updated_at();

drop trigger if exists teams_set_updated_at on public.teams;
create trigger teams_set_updated_at
before update on public.teams
for each row execute function public.set_updated_at();

drop trigger if exists team_private_details_set_updated_at on public.team_private_details;
create trigger team_private_details_set_updated_at
before update on public.team_private_details
for each row execute function public.set_updated_at();

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
before update on public.opportunities
for each row execute function public.set_updated_at();

drop trigger if exists connection_requests_set_updated_at on public.connection_requests;
create trigger connection_requests_set_updated_at
before update on public.connection_requests
for each row execute function public.set_updated_at();

drop trigger if exists support_tickets_set_updated_at on public.support_tickets;
create trigger support_tickets_set_updated_at
before update on public.support_tickets
for each row execute function public.set_updated_at();

-- Cria um perfil básico quando uma conta é criada pelo Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      'Atleta'
    )
  )
  on conflict (user_id) do nothing;

  insert into public.private_profiles (user_id, phone, address, birth_date, cpf)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'address', ''),
    nullif(new.raw_user_meta_data ->> 'birth_date', '')::date,
    nullif(new.raw_user_meta_data ->> 'cpf', '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.private_profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_private_details enable row level security;
alter table public.opportunities enable row level security;
alter table public.connection_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.support_tickets enable row level security;

-- Profiles: usuários autenticados veem perfis listados; cada pessoa também vê
-- e altera o próprio perfil independentemente de is_listed.
drop policy if exists "Listed profiles are visible to authenticated users" on public.profiles;
create policy "Listed profiles are visible to authenticated users"
on public.profiles for select to authenticated
using (is_listed or (select auth.uid()) = user_id);

drop policy if exists "Users create their own profile" on public.profiles;
create policy "Users create their own profile"
on public.profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own profile" on public.profiles;
create policy "Users delete their own profile"
on public.profiles for delete to authenticated
using ((select auth.uid()) = user_id);

-- Dados privados: somente o próprio usuário autenticado.
drop policy if exists "Users manage their private profile" on public.private_profiles;
create policy "Users manage their private profile"
on public.private_profiles for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Equipes e oportunidades: leitura para usuários autenticados;
-- escrita limitada à equipe proprietária.
drop policy if exists "Authenticated users view active teams" on public.teams;
create policy "Authenticated users view active teams"
on public.teams for select to authenticated
using (is_active or (select auth.uid()) = owner_user_id);

drop policy if exists "Owners create teams" on public.teams;
create policy "Owners create teams"
on public.teams for insert to authenticated
with check ((select auth.uid()) = owner_user_id);

drop policy if exists "Owners update teams" on public.teams;
create policy "Owners update teams"
on public.teams for update to authenticated
using ((select auth.uid()) = owner_user_id)
with check ((select auth.uid()) = owner_user_id);

drop policy if exists "Owners delete teams" on public.teams;
create policy "Owners delete teams"
on public.teams for delete to authenticated
using ((select auth.uid()) = owner_user_id);

drop policy if exists "Team owners view their private details" on public.team_private_details;
create policy "Team owners view their private details"
on public.team_private_details for select to authenticated
using (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners create their private details" on public.team_private_details;
create policy "Team owners create their private details"
on public.team_private_details for insert to authenticated
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners update their private details" on public.team_private_details;
create policy "Team owners update their private details"
on public.team_private_details for update to authenticated
using (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners delete their private details" on public.team_private_details;
create policy "Team owners delete their private details"
on public.team_private_details for delete to authenticated
using (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Authenticated users view open opportunities" on public.opportunities;
create policy "Authenticated users view open opportunities"
on public.opportunities for select to authenticated
using (
  status = 'open'
  and exists (
    select 1 from public.teams t
    where t.id = team_id and t.is_active
  )
  or exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners create opportunities" on public.opportunities;
create policy "Team owners create opportunities"
on public.opportunities for insert to authenticated
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners update opportunities" on public.opportunities;
create policy "Team owners update opportunities"
on public.opportunities for update to authenticated
using (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "Team owners delete opportunities" on public.opportunities;
create policy "Team owners delete opportunities"
on public.opportunities for delete to authenticated
using (
  exists (
    select 1 from public.teams t
    where t.id = team_id and t.owner_user_id = (select auth.uid())
  )
);

-- Solicitações: remetente e destinatário podem consultar; somente remetente
-- cria/apaga e somente destinatário atualiza o status.
drop policy if exists "Participants view connection requests" on public.connection_requests;
create policy "Participants view connection requests"
on public.connection_requests for select to authenticated
using (
  (select auth.uid()) = sender_user_id
  or (select auth.uid()) = recipient_user_id
);

drop policy if exists "Users create their own connection requests" on public.connection_requests;
create policy "Users create their own connection requests"
on public.connection_requests for insert to authenticated
with check ((select auth.uid()) = sender_user_id);

drop policy if exists "Recipients update connection requests" on public.connection_requests;
create policy "Recipients update connection requests"
on public.connection_requests for update to authenticated
using ((select auth.uid()) = recipient_user_id)
with check ((select auth.uid()) = recipient_user_id);

drop policy if exists "Senders delete pending connection requests" on public.connection_requests;
create policy "Senders delete pending connection requests"
on public.connection_requests for delete to authenticated
using ((select auth.uid()) = sender_user_id and status = 'pending');

-- Formulários públicos: qualquer visitante pode enviar, mas não consultar
-- nem alterar mensagens pelo cliente. A leitura/gestão deve ser feita por
-- backend confiável usando a service role, nunca exposta no navegador.
drop policy if exists "Visitors submit contact messages" on public.contact_messages;
create policy "Visitors submit contact messages"
on public.contact_messages for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));

drop policy if exists "Visitors submit support tickets" on public.support_tickets;
create policy "Visitors submit support tickets"
on public.support_tickets for insert to anon, authenticated
with check (user_id is null or user_id = (select auth.uid()));

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.private_profiles,
  public.teams,
  public.team_private_details,
  public.opportunities
to authenticated;

-- A solicitação não pode ser adulterada pelo destinatário além da mudança
-- do status; campos de sistema continuam usando seus valores padrão.
revoke all on public.connection_requests from anon, authenticated;
grant select, delete on public.connection_requests to authenticated;
grant insert (sender_user_id, recipient_user_id, sport, message)
  on public.connection_requests to authenticated;
grant update (status) on public.connection_requests to authenticated;

-- Os formulários aceitam somente envio pelo cliente, sem acesso de leitura.
revoke all on public.contact_messages, public.support_tickets from anon, authenticated;
grant insert (user_id, name, email, subject, message)
  on public.contact_messages to anon, authenticated;
grant insert (user_id, name, email, description)
  on public.support_tickets to anon, authenticated;

-- Fotos de perfil públicas; cada usuário só pode alterar arquivos dentro
-- da própria pasta, cujo primeiro segmento é o UUID da conta.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Avatar images are publicly readable" on storage.objects;
create policy "Avatar images are publicly readable"
on storage.objects for select to anon, authenticated
using (bucket_id = 'avatars');

drop policy if exists "Users upload their own avatars" on storage.objects;
create policy "Users upload their own avatars"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users update their own avatars" on storage.objects;
create policy "Users update their own avatars"
on storage.objects for update to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users delete their own avatars" on storage.objects;
create policy "Users delete their own avatars"
on storage.objects for delete to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Fotos públicas das equipes; somente o proprietário pode enviar e remover.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-badges', 'team-badges', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Team badge images are publicly readable" on storage.objects;
create policy "Team badge images are publicly readable"
on storage.objects for select to anon, authenticated
using (bucket_id = 'team-badges');

drop policy if exists "Team owners upload their badge images" on storage.objects;
create policy "Team owners upload their badge images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'team-badges'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Team owners delete their badge images" on storage.objects;
create policy "Team owners delete their badge images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'team-badges'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
