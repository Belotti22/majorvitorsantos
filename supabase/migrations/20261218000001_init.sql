-- Portal Major Vitor Santos — esquema inicial
-- Executar com: supabase db push (ou colar no SQL Editor do Supabase)

create extension if not exists "pgcrypto";
create extension if not exists "unaccent";

-- ===================== Papéis e perfis =====================
create table public.roles (
  key text primary key,
  label text not null,
  description text
);
insert into public.roles (key, label, description) values
  ('admin', 'Administrador', 'Acesso completo, inclusive usuários e configurações'),
  ('editor', 'Editor', 'Cria e edita conteúdo; envia para revisão'),
  ('revisor', 'Revisor', 'Revisa, aprova e publica conteúdo');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'editor' references public.roles(key),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Usuário só ganha perfil quando um administrador o cria (sem auto-cadastro público).
create or replace function public.current_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() = any(roles), false)
$$;

-- ===================== Fluxo editorial =====================
create type public.editorial_status as enum ('draft', 'review', 'approved', 'published', 'archived');

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ===================== Taxonomias =====================
create table public.categories (
  key text primary key,
  label text not null,
  sort int not null default 0
);

create table public.neighborhoods (
  slug text primary key,
  name text not null,
  lat double precision,
  lng double precision,
  geo_source text,
  created_at timestamptz not null default now()
);

create table public.sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  kind text not null default 'oficial', -- oficial | imprensa | gabinete
  notes text,
  last_checked_at timestamptz
);

-- ===================== Atividade legislativa =====================
create table public.legislative_items (
  id bigint primary key,                 -- ID oficial no SPL Online
  kind text not null,
  type text not null,
  type_official text not null,
  number int,
  year int not null,
  process text,
  protocol text,
  date date not null,
  summary text not null,
  plain_summary text,
  authorship text not null check (authorship in ('individual', 'coletiva')),
  situation text not null,
  phase text,
  sector text,
  stage text not null default 'tramitando',
  stage_note text,
  law text,
  law_date date,
  category text references public.categories(key),
  neighborhood_slug text references public.neighborhoods(slug),
  source_url text not null,
  document_url text,
  verified_at date not null,
  status public.editorial_status not null default 'published',
  needs_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.legislative_items (date desc);
create index on public.legislative_items (kind, year);
create index on public.legislative_items (category);
create index on public.legislative_items (neighborhood_slug);
create index legislative_items_fts on public.legislative_items using gin (to_tsvector('portuguese', summary));
create trigger trg_li_updated before update on public.legislative_items for each row execute function public.touch_updated_at();

create table public.legislative_authors (
  item_id bigint references public.legislative_items(id) on delete cascade,
  author text not null,
  position int not null,
  primary key (item_id, position)
);

create table public.legislative_status_history (
  id bigserial primary key,
  item_id bigint not null references public.legislative_items(id) on delete cascade,
  happened_at date not null,
  phase text,
  action text,
  note text,
  source_url text,
  collected_at timestamptz not null default now(),
  unique (item_id, happened_at, phase, action)
);

-- ===================== Projetos e iniciativas =====================
create table public.projects (
  slug text primary key,
  title text not null,
  category text references public.categories(key),
  project_status text not null, -- proposta_apresentada | em_analise | em_tramitacao | aprovado | vetado | sancionado | promulgado | em_implementacao | concluido | retirado | arquivado
  status_note text,
  summary text not null,
  context text, problem text, objective text, proposal text, role text, results text,
  organs text[] not null default '{}',
  record_ids bigint[] not null default '{}',
  image_url text, image_alt text,
  featured boolean not null default false,
  status public.editorial_status not null default 'draft',
  publish_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_projects_updated before update on public.projects for each row execute function public.touch_updated_at();

create table public.project_updates (
  id bigserial primary key,
  project_slug text not null references public.projects(slug) on delete cascade,
  happened_at date not null,
  label text not null,
  source_url text,
  created_at timestamptz not null default now()
);

-- ===================== Notícias =====================
create table public.news_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  url text,
  feed_url text
);

create table public.news (
  slug text primary key,
  kind text not null check (kind in ('mandato', 'imprensa', 'comunicado')),
  title text not null,
  outlet text not null,
  source_id uuid references public.news_sources(id),
  date date not null,
  category text,
  summary text not null,
  body text,
  url text not null,
  url_hash text generated always as (md5(lower(url))) stored,
  image_url text, image_credit text,
  related_record_ids bigint[] not null default '{}',
  related_projects text[] not null default '{}',
  status public.editorial_status not null default 'draft',
  publish_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index news_url_unique on public.news (url_hash); -- evita duplicidade de matérias
create trigger trg_news_updated before update on public.news for each row execute function public.touch_updated_at();

-- ===================== Bairros =====================
create table public.neighborhood_actions (
  id bigserial primary key,
  neighborhood_slug text not null references public.neighborhoods(slug),
  title text not null,
  description text,
  happened_at date,
  category text references public.categories(key),
  record_id bigint references public.legislative_items(id),
  lat double precision, lng double precision, -- somente coordenadas verificadas de logradouro público
  photo_url text,
  source_url text,
  status public.editorial_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===================== Agenda =====================
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('sessao', 'audiencia', 'evento', 'visita', 'reuniao')),
  start_date date not null,
  start_time time,
  end_date date,
  location text not null,
  description text,
  source_url text,
  status public.editorial_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===================== Documentos e mídia =====================
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'documento',
  file_path text,       -- Supabase Storage (bucket "documentos")
  external_url text,
  description text,
  record_id bigint references public.legislative_items(id),
  status public.editorial_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  file_path text not null,   -- Supabase Storage (bucket "midia")
  alt text not null,
  credit text,
  authorized boolean not null default false, -- autorização de uso confirmada
  created_at timestamptz not null default now()
);

-- ===================== Atendimento (dados pessoais — acesso restrito) =====================
create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  protocol text unique not null default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  name text not null,
  email text not null,
  phone text,
  neighborhood text,
  category text not null,
  subject text not null,
  message text not null,
  consent_at timestamptz not null,
  status text not null default 'novo' check (status in ('novo', 'em_atendimento', 'respondido', 'arquivado')),
  ip_hash text,
  created_at timestamptz not null default now()
);

-- ===================== Configurações, auditoria e sincronização =====================
create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.audit_logs (
  id bigserial primary key,
  actor uuid,
  action text not null,
  table_name text not null,
  row_key text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create table public.sync_logs (
  id bigserial primary key,
  source text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null check (status in ('ok', 'parcial', 'erro')),
  new_records int not null default 0,
  updated_records int not null default 0,
  message text
);

-- Auditoria automática de alterações de conteúdo
create or replace function public.audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor, action, table_name, row_key, before, after)
  values (auth.uid(), tg_op, tg_table_name,
          coalesce((to_jsonb(new) ->> 'slug'), (to_jsonb(new) ->> 'id'), (to_jsonb(old) ->> 'slug'), (to_jsonb(old) ->> 'id')),
          case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['legislative_items', 'projects', 'news', 'events', 'documents', 'media', 'neighborhood_actions', 'site_settings', 'profiles'] loop
    execute format('create trigger trg_audit_%1$s after insert or update or delete on public.%1$s for each row execute function public.audit_trigger()', t);
  end loop;
end $$;

-- ===================== Row Level Security =====================
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.neighborhoods enable row level security;
alter table public.sources enable row level security;
alter table public.legislative_items enable row level security;
alter table public.legislative_authors enable row level security;
alter table public.legislative_status_history enable row level security;
alter table public.projects enable row level security;
alter table public.project_updates enable row level security;
alter table public.news_sources enable row level security;
alter table public.news enable row level security;
alter table public.neighborhood_actions enable row level security;
alter table public.events enable row level security;
alter table public.documents enable row level security;
alter table public.media enable row level security;
alter table public.contact_requests enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.sync_logs enable row level security;

-- Leitura pública: somente conteúdo publicado
create policy "public read roles" on public.roles for select using (true);
create policy "public read categories" on public.categories for select using (true);
create policy "public read neighborhoods" on public.neighborhoods for select using (true);
create policy "public read sources" on public.sources for select using (true);
create policy "public read settings" on public.site_settings for select using (true);
create policy "public read items" on public.legislative_items for select using (status = 'published');
create policy "public read authors" on public.legislative_authors for select using (true);
create policy "public read history" on public.legislative_status_history for select using (true);
create policy "public read projects" on public.projects for select using (status = 'published' and (publish_at is null or publish_at <= now()));
create policy "public read project updates" on public.project_updates for select using (true);
create policy "public read news sources" on public.news_sources for select using (true);
create policy "public read news" on public.news for select using (status = 'published' and (publish_at is null or publish_at <= now()));
create policy "public read actions" on public.neighborhood_actions for select using (status = 'published');
create policy "public read events" on public.events for select using (status = 'published');
create policy "public read documents" on public.documents for select using (status = 'published');
create policy "public read media" on public.media for select using (authorized);

-- Equipe: leitura de tudo
create policy "staff read items" on public.legislative_items for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read projects" on public.projects for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read news" on public.news for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read events" on public.events for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read documents" on public.documents for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read actions" on public.neighborhood_actions for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read media" on public.media for select using (public.has_role(array['admin','editor','revisor']));
create policy "staff read sync" on public.sync_logs for select using (public.has_role(array['admin','editor','revisor']));
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.has_role(array['admin']));

-- Escrita: editor cria e edita; publicação exige revisor ou admin (garantido também no servidor)
do $$
declare t text;
begin
  foreach t in array array['legislative_items', 'legislative_authors', 'legislative_status_history', 'projects', 'project_updates', 'news', 'news_sources', 'events', 'documents', 'media', 'neighborhood_actions', 'neighborhoods', 'categories', 'sources'] loop
    execute format('create policy "staff insert %1$s" on public.%1$s for insert with check (public.has_role(array[''admin'',''editor'',''revisor'']))', t);
    execute format('create policy "staff update %1$s" on public.%1$s for update using (public.has_role(array[''admin'',''editor'',''revisor'']))', t);
    execute format('create policy "admin delete %1$s" on public.%1$s for delete using (public.has_role(array[''admin'']))', t);
  end loop;
end $$;

create or replace function public.guard_publication() returns trigger language plpgsql as $$
begin
  if new.status in ('approved', 'published') and coalesce(old.status::text, '') <> new.status::text
     and not public.has_role(array['admin', 'revisor']) and auth.uid() is not null then
    raise exception 'Somente revisor ou administrador pode aprovar ou publicar';
  end if;
  return new;
end $$;
create trigger trg_guard_news before insert or update on public.news for each row execute function public.guard_publication();
create trigger trg_guard_projects before insert or update on public.projects for each row execute function public.guard_publication();
create trigger trg_guard_events before insert or update on public.events for each row execute function public.guard_publication();
create trigger trg_guard_items before insert or update on public.legislative_items for each row execute function public.guard_publication();

create policy "admin manage settings" on public.site_settings for all using (public.has_role(array['admin'])) with check (public.has_role(array['admin']));
create policy "admin manage profiles" on public.profiles for all using (public.has_role(array['admin'])) with check (public.has_role(array['admin']));
create policy "admin read audit" on public.audit_logs for select using (public.has_role(array['admin']));

-- contact_requests: nenhuma política pública. Inserção apenas pela API do servidor (service role);
-- leitura e atualização somente por admin.
create policy "admin read contacts" on public.contact_requests for select using (public.has_role(array['admin']));
create policy "admin update contacts" on public.contact_requests for update using (public.has_role(array['admin']));

-- Storage: buckets públicos de leitura para documentos e mídia autorizada
insert into storage.buckets (id, name, public) values ('documentos', 'documentos', true), ('midia', 'midia', true)
  on conflict (id) do nothing;
create policy "staff upload" on storage.objects for insert with check (bucket_id in ('documentos', 'midia') and public.has_role(array['admin','editor','revisor']));
create policy "admin delete objects" on storage.objects for delete using (bucket_id in ('documentos', 'midia') and public.has_role(array['admin']));
