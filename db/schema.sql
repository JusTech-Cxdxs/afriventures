-- The database of the Afri Ventures website. Safe to run again: it only creates what is missing.

create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password text not null,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- Only a fingerprint of each sign-in or reset key is stored, never the key itself.
create table if not exists sessions (
  token text primary key,
  user_id integer not null references users on delete cascade,
  expires_at timestamptz not null
);
create table if not exists resets (
  token text primary key,
  user_id integer not null references users on delete cascade,
  expires_at timestamptz not null
);

-- Recent attempts, to slow down guessing and form spam.
create table if not exists attempts (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_key on attempts (key, at);

create table if not exists settings (
  key text primary key,
  value jsonb not null
);

create table if not exists enquiries (
  id serial primary key,
  created_at timestamptz not null default now(),
  team text not null,
  name text not null,
  email text not null,
  phone text not null default '',
  company text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'in progress', 'answered', 'closed', 'spam')),
  assignee integer references users on delete set null,
  delivered boolean not null default false,
  reminded_at timestamptz
);

create table if not exists notes (
  id serial primary key,
  enquiry_id integer not null references enquiries on delete cascade,
  user_id integer references users on delete set null,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists activity (
  id serial primary key,
  at timestamptz not null default now(),
  user_id integer references users on delete set null,
  action text not null
);

-- Words and pictures changed in the admin. A section not listed here shows what came with the site.
create table if not exists content (
  section text primary key,
  draft jsonb,
  live jsonb
);
-- What each publish replaced, so that it can be undone. An empty value means "as it came with the site".
create table if not exists content_history (
  id serial primary key,
  section text not null,
  value jsonb,
  user_id integer references users on delete set null,
  at timestamptz not null default now()
);

create table if not exists files (
  id text primary key,
  name text not null,
  type text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

-- Visits of people who accepted: counted, never tied to a person.
create table if not exists visits (
  day date not null default current_date,
  page text not null,
  country text not null,
  device text not null,
  source text not null,
  total integer not null default 1,
  primary key (day, page, country, device, source)
);

-- Added after the first version; each line is safe to run again.
alter table users add column if not exists team text not null default '';
alter table enquiries add column if not exists country text not null default '';
alter table enquiries add column if not exists cv bytea;
alter table enquiries add column if not exists cv_name text not null default '';
alter table notes add column if not exists sent boolean not null default false;
alter table enquiries add column if not exists part text not null default '';

-- A CV too large to arrive in one request waits here, in pieces, until its message is sent.
create table if not exists cv_parts (
  id text not null,
  part integer not null,
  bytes bytea not null,
  at timestamptz not null default now(),
  primary key (id, part)
);

-- Fourth review: more kinds of enquiry, more roles, the news blog, large files and a record of mail.
alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check (role in ('admin', 'editor', 'member', 'hr'));
alter table users add column if not exists last_sign_in timestamptz;
alter table users add column if not exists totp text not null default '';
alter table users add column if not exists totp_on boolean not null default false;
-- A sign-in waiting for its code from the authenticator app.
alter table sessions add column if not exists pending boolean not null default false;

alter table enquiries add column if not exists kind text not null default 'other';
alter table enquiries add column if not exists business text not null default '';
alter table enquiries add column if not exists position text not null default '';
alter table enquiries add column if not exists stage text not null default 'new';
alter table enquiries add column if not exists chat text not null default '';
-- Enquiries saved before there were kinds take theirs from the team they were sent to.
update enquiries set kind = case team when 'careers' then 'cv' when 'media' then 'press' when 'partner' then 'partnership' when 'supplier' then 'supply' else 'buy' end where kind = 'other' and business = '' and position = '' and id <= coalesce((select (value #>> '{}')::int from settings where key = 'kinds_from'), 2147483647);
insert into settings (key, value) select 'kinds_from', to_jsonb(coalesce(max(id), 0)) from enquiries on conflict (key) do nothing;
alter table notes add column if not exists subject text not null default '';

create table if not exists articles (
  id serial primary key,
  slug text not null unique,
  -- What visitors see; empty until first published.
  live jsonb,
  draft jsonb,
  publish_at timestamptz,
  views integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Large uploads are kept in pieces; files.bytes stays empty for them.
alter table files alter column bytes drop not null;
alter table files add column if not exists size bigint not null default 0;
alter table files add column if not exists alt text not null default '';
update files set size = octet_length(bytes) where size = 0 and bytes is not null;
create table if not exists file_parts (
  file_id text not null,
  part integer not null,
  bytes bytea not null,
  at timestamptz not null default now(),
  primary key (file_id, part)
);

create table if not exists mail_log (
  id serial primary key,
  at timestamptz not null default now(),
  recipient text not null,
  subject text not null,
  message jsonb not null,
  enquiry_id integer references enquiries on delete cascade,
  error text not null default ''
);

-- One row for each piece.
create unique index if not exists file_parts_one on file_parts (file_id, part);

-- The website assistant: conversations (kept only as long as the admin sets) and the month's use.
create table if not exists chats (
  id text primary key,
  page text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  enquiry_id integer references enquiries on delete set null
);
create table if not exists chat_messages (
  id serial primary key,
  chat_id text not null references chats on delete cascade,
  role text not null,
  content text not null,
  unanswered boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists chat_messages_chat on chat_messages (chat_id, id);
create table if not exists ai_usage (
  month text primary key,
  answers integer not null default 0,
  input bigint not null default 0,
  output bigint not null default 0
);

-- What each model was asked, day by day.
-- ai_models.until is added below: when a model that reached its limit can be asked again.
create table if not exists ai_models (
  day date not null,
  model text not null,
  requests integer not null default 0,
  input bigint not null default 0,
  output bigint not null default 0,
  limited integer not null default 0,
  primary key (day, model)
);
alter table ai_models add column if not exists until timestamptz;

-- Answers that staff teach the assistant.
create table if not exists knowledge (
  id serial primary key,
  question text not null,
  answer text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
