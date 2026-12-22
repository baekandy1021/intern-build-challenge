-- Run once in the Supabase SQL editor (Dashboard → SQL Editor → New query).

create table if not exists listings (
  id                    text primary key,
  address               text not null,
  city                  text not null,
  state                 text not null,
  zip                   text,
  property_type         text,
  beds                  numeric,
  baths                 numeric,
  sqft                  integer,
  year_built            integer,
  lot_sqft              integer,
  list_price            numeric not null,
  arv_estimate          numeric,
  repair_estimate       numeric,
  rent_estimate_monthly numeric,
  days_listed           integer,
  status                text,
  source                text,
  created_at            timestamptz not null default now()
);

create table if not exists shortlist (
  listing_id text primary key references listings(id) on delete cascade,
  note       text,
  added_at   timestamptz not null default now()
);

-- RLS on, no policies: the browser (anon key) can't read or write anything.
-- All access goes through Next.js server code using the secret key.
alter table listings  enable row level security;
alter table shortlist enable row level security;
