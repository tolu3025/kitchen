-- Batife Kitchen - Complete Supabase Schema & RLS Policies
-- Run in your Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.app_role as enum ('customer', 'driver', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'delivered',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  default_lat double precision,
  default_lng double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- User Roles
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index if not exists idx_user_roles_user_id on public.user_roles(user_id);

-- Security definer role check
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

-- Menu Categories
create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Menu Items
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  image_url text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  prep_time_minutes integer not null default 20,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_menu_items_category on public.menu_items(category_id);

-- Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  driver_id uuid references auth.users(id) on delete set null,
  status public.order_status not null default 'pending',
  payment_status text not null default 'unpaid',
  payment_reference text,
  subtotal numeric(10, 2) not null default 0,
  delivery_fee numeric(10, 2) not null default 500,
  total numeric(10, 2) not null default 0,
  delivery_address text not null,
  delivery_lat double precision,
  delivery_lng double precision,
  customer_phone text not null,
  delivery_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_driver on public.orders(driver_id);
create index if not exists idx_orders_status on public.orders(status);

-- Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null,
  special_instructions text,
  created_at timestamptz not null default now()
);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- Order History
create table if not exists public.order_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  changed_by uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_order_history_order on public.order_history(order_id);

-- Auto-create profile and default customer role on sign up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (user_id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_history enable row level security;

-- RLS Policies
create policy "Users view own profile or admins/drivers view profiles"
  on public.profiles for select
  using (
    auth.uid() = user_id
    or public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'driver')
  );

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = user_id);

create policy "Users view own roles or admin views all"
  on public.user_roles for select
  using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

create policy "Admins manage roles"
  on public.user_roles for all
  using (public.has_role(auth.uid(), 'admin'));

create policy "Public read menu categories"
  on public.menu_categories for select
  using (true);

create policy "Admins manage menu categories"
  on public.menu_categories for all
  using (public.has_role(auth.uid(), 'admin'));

create policy "Public read menu items"
  on public.menu_items for select
  using (true);

create policy "Admins manage menu items"
  on public.menu_items for all
  using (public.has_role(auth.uid(), 'admin'));

create policy "Customers view own orders, drivers view ready/assigned, admins view all"
  on public.orders for select
  using (
    auth.uid() = customer_id
    or auth.uid() = driver_id
    or (public.has_role(auth.uid(), 'driver') and driver_id is null and status in ('confirmed', 'preparing', 'ready'))
    or public.has_role(auth.uid(), 'admin')
  );

create policy "Authenticated customers create orders"
  on public.orders for insert
  with check (auth.uid() = customer_id);

create policy "Admins and drivers update orders"
  on public.orders for update
  using (
    public.has_role(auth.uid(), 'admin')
    or public.has_role(auth.uid(), 'driver')
    or auth.uid() = customer_id
  );

create policy "Read order items for visible orders"
  on public.order_items for select
  using (
    exists (select 1 from public.orders o where o.id = order_id)
  );

create policy "Insert order items for own orders"
  on public.order_items for insert
  with check (
    exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
  );

create policy "Read order history for visible orders"
  on public.order_history for select
  using (
    exists (select 1 from public.orders o where o.id = order_id)
  );

-- Storage bucket for menu images
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

create policy "Public read menu-images"
  on storage.objects for select
  using (bucket_id = 'menu-images');

create policy "Admins upload menu-images"
  on storage.objects for insert
  with check (bucket_id = 'menu-images' and public.has_role(auth.uid(), 'admin'));

-- Realtime publication
alter publication supabase_realtime add table public.orders;

-- Seed Categories
insert into public.menu_categories (id, name, slug, description, sort_order, is_active) values
  ('11111111-1111-1111-1111-111111111111', 'Rice Dishes', 'rice-dishes', 'Delicious rice-based Nigerian classics', 1, true),
  ('22222222-2222-2222-2222-222222222222', 'Grilled & Roasted', 'grilled-roasted', 'Smoky, flavorful grilled meats and fish', 2, true),
  ('33333333-3333-3333-3333-333333333333', 'Soups & Swallows', 'soups-swallows', 'Traditional Nigerian soups with your choice of swallow', 3, true),
  ('44444444-4444-4444-4444-444444444444', 'Street Food', 'street-food', 'Popular Nigerian street snacks and bites', 4, true),
  ('55555555-5555-5555-5555-555555555555', 'Drinks', 'drinks', 'Refreshing beverages to complement your meal', 5, true)
on conflict (id) do nothing;

-- Seed 20 Nigerian Menu Items
insert into public.menu_items (category_id, name, description, price, prep_time_minutes, tags, is_featured, is_available, image_url) values
  ('11111111-1111-1111-1111-111111111111', 'Jollof Rice', 'Smoky, tomato-infused party jollof rice cooked to perfection with special spices', 2500, 25, array['spicy','popular','party-style'], true, true, 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400'),
  ('11111111-1111-1111-1111-111111111111', 'Fried Rice', 'Colorful Nigerian fried rice with mixed vegetables, liver, and prawns', 2800, 20, array['colorful','vegetables'], true, true, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400'),
  ('11111111-1111-1111-1111-111111111111', 'Coconut Rice', 'Creamy, aromatic rice cooked in fresh coconut milk', 2200, 20, array['creamy','coconut'], false, true, 'https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400'),
  ('11111111-1111-1111-1111-111111111111', 'Native Jollof', 'Traditional village-style jollof with palm oil and local spices', 2700, 30, array['traditional','palm-oil'], false, true, 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400'),
  ('22222222-2222-2222-2222-222222222222', 'Suya', 'Spicy grilled beef skewers marinated in yaji spice blend, served with fresh onions', 3500, 20, array['spicy','grilled','popular'], true, true, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400'),
  ('22222222-2222-2222-2222-222222222222', 'Grilled Chicken', 'Whole chicken marinated in special spices and grilled to golden perfection', 4500, 35, array['grilled','whole-chicken'], true, true, 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400'),
  ('22222222-2222-2222-2222-222222222222', 'Peppered Snail', 'Tender snails in spicy pepper sauce, a true delicacy', 5000, 25, array['spicy','delicacy'], false, true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
  ('22222222-2222-2222-2222-222222222222', 'Grilled Fish', 'Whole tilapia or croaker grilled with peppers and onions', 4000, 30, array['grilled','seafood'], false, true, 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=400'),
  ('22222222-2222-2222-2222-222222222222', 'Asun', 'Spicy grilled goat meat chunks, smoky and flavorful', 4500, 25, array['spicy','goat-meat'], false, true, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400'),
  ('33333333-3333-3333-3333-333333333333', 'Egusi Soup', 'Rich melon seed soup with assorted meat, stockfish, and vegetables', 3000, 30, array['soup','traditional'], false, true, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400'),
  ('33333333-3333-3333-3333-333333333333', 'Ogbono Soup', 'Draw soup made from ground ogbono seeds, smooth and delicious', 2800, 25, array['soup','draw-soup'], false, true, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400'),
  ('33333333-3333-3333-3333-333333333333', 'Efo Riro', 'Yoruba-style spinach stew with assorted meat and fish', 2800, 25, array['soup','vegetables'], false, true, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400'),
  ('33333333-3333-3333-3333-333333333333', 'Pounded Yam', 'Smooth, stretchy pounded yam - perfect with any soup', 1500, 15, array['swallow'], false, true, 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=400'),
  ('44444444-4444-4444-4444-444444444444', 'Puff Puff', 'Sweet, fluffy Nigerian doughnuts - 10 pieces per serving', 800, 15, array['snack','sweet'], false, true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
  ('44444444-4444-4444-4444-444444444444', 'Meat Pie', 'Flaky pastry filled with seasoned minced meat and vegetables', 500, 10, array['snack','pastry'], false, true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
  ('44444444-4444-4444-4444-444444444444', 'Small Chops Platter', 'Assorted finger foods: spring rolls, samosa, puff puff, peppered gizzard', 3500, 20, array['party','assorted'], false, true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
  ('44444444-4444-4444-4444-444444444444', 'Akara', 'Crispy bean cakes, deep fried to golden perfection - 6 pieces', 600, 15, array['snack','beans'], false, true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400'),
  ('55555555-5555-5555-5555-555555555555', 'Chapman', 'Classic Nigerian cocktail with Fanta, Sprite, and bitters', 1500, 5, array['drink','cocktail'], false, true, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400'),
  ('55555555-5555-5555-5555-555555555555', 'Zobo', 'Refreshing hibiscus drink with ginger and pineapple', 800, 5, array['drink','traditional'], false, true, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400'),
  ('55555555-5555-5555-5555-555555555555', 'Palm Wine', 'Fresh, natural palm wine - sweet and milky', 1200, 5, array['drink','traditional','alcoholic'], false, true, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400');
