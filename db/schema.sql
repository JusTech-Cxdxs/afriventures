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

-- A CV too large to arrive in one request waits here, in pieces, until its message is sent.
create table if not exists cv_parts (
  id text not null,
  part integer not null,
  bytes bytea not null,
  at timestamptz not null default now(),
  primary key (id, part)
);
