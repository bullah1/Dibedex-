create table public.wholesale_inquiries (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  phone text not null,
  location text not null,
  quantity integer not null check (quantity > 0 and quantity <= 1000000),
  note text,
  status text not null default 'new' check (status in ('new','quoted','ordered','cancelled')),
  admin_note text,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Only the server (service role) reads/writes; no public policies.
alter table public.wholesale_inquiries enable row level security;
revoke all on public.wholesale_inquiries from anon, authenticated;
grant all on public.wholesale_inquiries to service_role;
create index wholesale_inquiries_created_at_idx on public.wholesale_inquiries (created_at desc);
create index wholesale_inquiries_phone_created_idx on public.wholesale_inquiries (phone, created_at desc);
