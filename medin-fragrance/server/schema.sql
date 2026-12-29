create table if not exists skus (
  sku text primary key,
  slug text not null,
  series text not null,
  size text not null,
  price int not null check (price between 0 and 10000000),
  stock int,                                  -- empty = not counted
  hidden boolean not null default false,
  pos int not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists skus_slug on skus (slug);

create table if not exists scents (           -- scents added or changed in the admin; the rest come from js/content.js
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists promos (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  text jsonb not null default '{}',
  kind text not null check (kind in ('percent', 'amount', 'shipping')),
  value int not null default 0 check (value >= 0),
  scope jsonb not null default '[]',
  code text,
  first boolean not null default false,
  min int not null default 0 check (min >= 0),
  max int check (max > 0),
  starts timestamptz,
  ends timestamptz,
  active boolean not null default false,
  popup boolean not null default false,
  look text not null default 'hibiscus',
  picture text,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value between 1 and 100)
);
create unique index if not exists promos_code on promos (upper(code)) where code is not null;

create table if not exists orders (
  id bigint generated always as identity (start with 1001) primary key,
  user_id text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'packed', 'shipped', 'cancelled')),
  items jsonb not null,
  sub int not null, off int not null, delivery int not null, total int not null check (total >= 0),
  promo uuid references promos (id) on delete set null,
  promo_name jsonb,
  email text not null, name text not null, phone text not null, address jsonb not null, note text not null default '',
  bill text unique, bill_url text,
  tracking text not null default '',
  late boolean not null default false,        -- paid after the order had already been cancelled
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists orders_user on orders (user_id, id desc);
create index if not exists orders_phone on orders (phone);
create index if not exists orders_pending on orders (created_at) where status = 'pending';

create table if not exists settings (key text primary key, value jsonb not null);

create table if not exists files (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists audit (
  id bigint generated always as identity primary key,
  who text not null,
  what text not null,
  detail jsonb,
  at timestamptz not null default now()
);

create table if not exists tries (key text primary key, count int not null, until timestamptz not null);
