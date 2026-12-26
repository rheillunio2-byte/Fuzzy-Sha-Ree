-- Run once in the Supabase SQL editor.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null check (reference ~ '^FSR-[A-Z0-9]{1,12}$'),
  customer jsonb not null check (jsonb_typeof(customer) = 'object' and pg_column_size(customer) < 4000),
  items jsonb not null check (jsonb_typeof(items) = 'array' and pg_column_size(items) < 30000),
  estimated_total numeric not null default 0 check (estimated_total >= 0) -- as sent by the browser: verify before charging,
  status text not null default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled'))
);
alter table public.orders enable row level security;
-- Visitors may only add an order (status 'new'). Nobody can read orders with the public key.
drop policy if exists "public can place orders" on public.orders;
create policy "public can place orders" on public.orders for insert to anon with check (status = 'new');
