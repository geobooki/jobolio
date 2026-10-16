create extension if not exists "pgcrypto";

create table if not exists public.source_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cv', 'linkedin', 'note', 'project', 'certificate')),
  title text not null,
  raw_text text,
  storage_path text,
  mime_type text,
  checksum text,
  visibility_policy jsonb not null default '{"default":"private"}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization text,
  role text,
  start_date date,
  end_date date,
  context text,
  problem text,
  actions jsonb not null default '[]'::jsonb,
  tools jsonb not null default '[]'::jsonb,
  collaborators jsonb not null default '[]'::jsonb,
  contribution_scope text not null default 'unclear',
  outcomes jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  visibility text not null default 'private',
  verification_status text not null default 'needs_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  company text,
  source_url text,
  raw_text text not null,
  source_type text not null default 'pasted',
  analysis_status text not null default 'pending',
  analysis_json jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('cv', 'linkedin', 'portfolio')),
  target_role text,
  job_post_id uuid references public.job_posts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version_name text not null,
  content_json jsonb not null,
  source_snapshot jsonb not null default '{}'::jsonb,
  job_snapshot jsonb,
  generation_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.source_documents enable row level security;
alter table public.experiences enable row level security;
alter table public.job_posts enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;

create policy "users own source documents" on public.source_documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own experiences" on public.experiences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own job posts" on public.job_posts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own documents" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own document versions" on public.document_versions for all
  using (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid()))
  with check (exists (select 1 from public.documents d where d.id = document_id and d.user_id = auth.uid()));
