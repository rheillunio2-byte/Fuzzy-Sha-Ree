create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null check (char_length(reference) <= 20),
  customer jsonb not null check (pg_column_size(customer) < 4000),
  items jsonb not null check (pg_column_size(items) < 30000),
  estimated_total numeric not null default 0,
  status text not null default 'new'
);
alter table public.orders enable row level security;
-- Visitors may only add an order (status 'new'). Nobody can read orders with the public key.
create policy "public can place orders" on public.orders for insert to anon with check (status = 'new');
