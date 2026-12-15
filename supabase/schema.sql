-- =====================================================================
--  écru store : database schema, Row Level Security, storage, functions
--  Run this whole file once in Supabase -> SQL Editor -> New query.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------- Admin accounts ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Collections ----------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text,
  image_path text,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  category text not null default 'Clothing',
  colors jsonb not null default '[]'::jsonb,       -- [{"name":"Black","hex":"#000000"}]
  featured boolean not null default false,
  published boolean not null default false,
  collection_id uuid references public.collections(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_sizes (
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  stock int not null default 0 check (stock >= 0),
  primary key (product_id, size)
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  path text not null,
  position int not null default 0
);

create index if not exists product_images_product_idx on public.product_images(product_id);
create index if not exists products_collection_idx on public.products(collection_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- ---------- Orders ----------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  email text not null,
  phone text not null default '',
  address text not null,
  city text not null default '',
  country text not null default '',
  notes text not null default '',
  total numeric(10,2) not null default 0,
  status text not null default 'pending'
    check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  size text not null,
  color text not null default '',
  price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  image_url text
);

create index if not exists order_items_order_idx on public.order_items(order_id);

-- Put stock back when an order is cancelled
create or replace function public.restock_on_cancel()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.product_sizes ps
       set stock = ps.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = new.id and oi.product_id = ps.product_id and oi.size = ps.size;
  end if;
  return new;
end $$;

drop trigger if exists orders_restock on public.orders;
create trigger orders_restock after update of status on public.orders
for each row execute function public.restock_on_cancel();

-- =====================================================================
--  Row Level Security
-- =====================================================================
alter table public.admins         enable row level security;
alter table public.collections    enable row level security;
alter table public.products       enable row level security;
alter table public.product_sizes  enable row level security;
alter table public.product_images enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

-- admins: a signed-in user can only see their own row. Nobody can write from the app.
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select to authenticated
  using (user_id = auth.uid());

-- collections
drop policy if exists "collections public read" on public.collections;
create policy "collections public read" on public.collections for select
  using (published or public.is_admin());
drop policy if exists "collections admin write" on public.collections;
create policy "collections admin write" on public.collections for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- products
drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select
  using (published or public.is_admin());
drop policy if exists "products admin write" on public.products;
create policy "products admin write" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- sizes and images are visible only when their product is visible (products RLS applies in the sub-select)
drop policy if exists "sizes public read" on public.product_sizes;
create policy "sizes public read" on public.product_sizes for select
  using (exists (select 1 from public.products p where p.id = product_id));
drop policy if exists "sizes admin write" on public.product_sizes;
create policy "sizes admin write" on public.product_sizes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "images public read" on public.product_images;
create policy "images public read" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id));
drop policy if exists "images admin write" on public.product_images;
create policy "images admin write" on public.product_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- orders: ONLY admins can read or change. Customers never read the table directly.
drop policy if exists "orders admin all" on public.orders;
create policy "orders admin all" on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "order items admin all" on public.order_items;
create policy "order items admin all" on public.order_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
--  Checkout functions (run with elevated rights, validate everything)
-- =====================================================================
create or replace function public.place_order(customer jsonb, items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_number text;
  v_total numeric := 0;
  v_item jsonb;
  v_prod public.products%rowtype;
  v_qty int;
  v_img text;
begin
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  if jsonb_array_length(items) > 50 then
    raise exception 'Too many items in one order.';
  end if;
  if coalesce(trim(customer->>'name'), '') = ''
     or coalesce(trim(customer->>'email'), '') = ''
     or coalesce(trim(customer->>'address'), '') = '' then
    raise exception 'Name, email and address are required.';
  end if;
  if (customer->>'email') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please enter a valid email address.';
  end if;

  v_number := 'EC-' || nextval('public.order_number_seq');

  insert into public.orders (order_number, customer_name, email, phone, address, city, country, notes)
  values (
    v_number,
    left(trim(customer->>'name'), 200),
    left(trim(customer->>'email'), 200),
    left(coalesce(customer->>'phone', ''), 50),
    left(trim(customer->>'address'), 500),
    left(coalesce(customer->>'city', ''), 100),
    left(coalesce(customer->>'country', ''), 100),
    left(coalesce(customer->>'notes', ''), 1000)
  )
  returning id into v_id;

  for v_item in select * from jsonb_array_elements(items) loop
    v_qty := (v_item->>'qty')::int;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'Invalid quantity.';
    end if;

    select * into v_prod from public.products
     where id = (v_item->>'product_id')::uuid and published;
    if not found then
      raise exception 'A product in your cart is no longer available.';
    end if;

    -- atomic stock decrement: fails if there is not enough stock
    update public.product_sizes
       set stock = stock - v_qty
     where product_id = v_prod.id and size = v_item->>'size' and stock >= v_qty;
    if not found then
      raise exception 'Not enough stock for % in size %.', v_prod.name, v_item->>'size';
    end if;

    select url into v_img from public.product_images
     where product_id = v_prod.id order by position limit 1;

    -- price always comes from the database, never from the browser
    insert into public.order_items (order_id, product_id, name, size, color, price, quantity, image_url)
    values (v_id, v_prod.id, v_prod.name, v_item->>'size', coalesce(v_item->>'color', ''),
            v_prod.price, v_qty, v_img);

    v_total := v_total + v_prod.price * v_qty;
  end loop;

  update public.orders set total = v_total where id = v_id;

  return jsonb_build_object('id', v_id, 'order_number', v_number);
end $$;

create or replace function public.get_order(oid uuid)
returns jsonb
language sql
security definer
stable
set search_path = public
as $$
  select jsonb_build_object(
    'order_number', o.order_number,
    'customer_name', o.customer_name,
    'status', o.status,
    'total', o.total,
    'created_at', o.created_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.name, 'size', i.size, 'color', i.color,
        'price', i.price, 'quantity', i.quantity, 'image_url', i.image_url))
      from public.order_items i where i.order_id = o.id), '[]'::jsonb)
  )
  from public.orders o where o.id = oid;
$$;

revoke all on function public.place_order(jsonb, jsonb) from public;
revoke all on function public.get_order(uuid) from public;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;
grant execute on function public.get_order(uuid) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- =====================================================================
--  Storage bucket for product images
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read" on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
