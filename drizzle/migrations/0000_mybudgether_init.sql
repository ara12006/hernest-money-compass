create type public.app_role as enum ('admin', 'client');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Read own roles or all as admin" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  display_name text not null default '',
  email text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or all as admin" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null check (type in ('income', 'expense')),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Signed-in users read categories" on public.categories
  for select to authenticated using (true);
create policy "Admins add categories" on public.categories
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins edit categories" on public.categories
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  type text not null check (type in ('income', 'expense')),
  amount bigint not null check (amount > 0),
  note text not null default '',
  occurred_on date not null default current_date,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc, id);
create index transactions_category_idx on public.transactions (category_id);
grant select, insert, update, delete on public.transactions to authenticated;
grant all on public.transactions to service_role;
alter table public.transactions enable row level security;
create policy "Own transactions" on public.transactions
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  month date not null,
  limit_amount bigint not null check (limit_amount > 0),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, month, category_id)
);
create index budgets_category_idx on public.budgets (category_id);
grant select, insert, update, delete on public.budgets to authenticated;
grant all on public.budgets to service_role;
alter table public.budgets enable row level security;
create policy "Own budgets" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null,
  target_amount bigint not null check (target_amount > 0),
  saved_amount bigint not null default 0 check (saved_amount >= 0),
  deadline date,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index savings_goals_user_idx on public.savings_goals (user_id, created_at desc);
grant select, insert, update, delete on public.savings_goals to authenticated;
grant all on public.savings_goals to service_role;
alter table public.savings_goals enable row level security;
create policy "Own savings goals" on public.savings_goals
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

insert into public.categories (name, type) values
  ('Belanja Harian', 'expense'),
  ('Perawatan Diri', 'expense'),
  ('Fashion', 'expense'),
  ('Kesehatan', 'expense'),
  ('Pendidikan', 'expense'),
  ('Transportasi', 'expense'),
  ('Keluarga', 'expense'),
  ('Hiburan', 'expense'),
  ('Tabungan', 'expense'),
  ('Gaji', 'income'),
  ('Usaha Sampingan', 'income');

-- Sample data for one user: last 3 months of transactions, budgets and 3 savings goals.
create or replace function public.seed_sample_data(_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  f numeric := 0.85 + (abs(hashtext(_user_id::text)) % 31) / 100.0;
  m int;
  base date;
begin
  for m in 0..2 loop
    base := (date_trunc('month', current_date) - make_interval(months => m))::date;
    insert into public.transactions (user_id, category_id, type, amount, note, occurred_on, is_sample)
    select _user_id, c.id, c.type, (round(t.amount * f / 1000) * 1000)::bigint, t.note, base + t.d, true
    from (values
      (0, 'Gaji', 6500000, 'Gaji bulanan'),
      (1, 'Keluarga', 1200000, 'Kiriman untuk orang tua'),
      (2, 'Belanja Harian', 450000, 'Belanja mingguan di pasar'),
      (4, 'Transportasi', 150000, 'Isi saldo transportasi'),
      (6, 'Perawatan Diri', 275000, 'Skincare bulanan'),
      (8, 'Belanja Harian', 380000, 'Belanja sayur dan lauk'),
      (9, 'Usaha Sampingan', 850000, 'Penjualan kue online'),
      (11, 'Kesehatan', 180000, 'Vitamin dan obat'),
      (13, 'Fashion', 320000, 'Hijab dan blus baru'),
      (14, 'Hiburan', 120000, 'Nonton dan ngopi bareng teman'),
      (15, 'Belanja Harian', 410000, 'Belanja mingguan'),
      (16, 'Pendidikan', 350000, 'Kursus online'),
      (17, 'Transportasi', 135000, 'Ojek online'),
      (18, 'Tabungan', 500000, 'Setor tabungan rutin')
    ) as t(d, cat, amount, note)
    join public.categories c on c.name = t.cat
    where base + t.d <= current_date;

    insert into public.budgets (user_id, category_id, month, limit_amount, is_sample)
    select _user_id, c.id, base, b.amount, true
    from (values
      ('Belanja Harian', 1500000),
      ('Perawatan Diri', 300000),
      ('Fashion', 300000),
      ('Transportasi', 350000),
      ('Hiburan', 200000),
      ('Kesehatan', 250000)
    ) as b(cat, amount)
    join public.categories c on c.name = b.cat
    on conflict do nothing;
  end loop;

  insert into public.savings_goals (user_id, name, target_amount, saved_amount, deadline, is_sample) values
    (_user_id, 'Dana Darurat', 15000000, 6500000, (current_date + interval '10 months')::date, true),
    (_user_id, 'Liburan ke Lombok', 5000000, 1750000, (current_date + interval '6 months')::date, true),
    (_user_id, 'Kursus Bahasa Inggris', 3000000, 2400000, (current_date + interval '2 months')::date, true);
end;
$$;
revoke execute on function public.seed_sample_data(uuid) from public, anon, authenticated;
grant execute on function public.seed_sample_data(uuid) to service_role;

create or replace function public.handle_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_roles (user_id, role) values (new.user_id, 'client')
  on conflict (user_id, role) do nothing;
  perform public.seed_sample_data(new.user_id);
  return new;
end;
$$;
revoke execute on function public.handle_new_profile() from public, anon, authenticated;

create trigger profiles_after_insert
  after insert on public.profiles
  for each row execute function public.handle_new_profile();

-- Per-user summaries (run as the caller, so each user only sees her own rows).
create or replace function public.monthly_totals(_months int default 6)
returns table (month date, income bigint, expense bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select g.m::date as month,
    coalesce(sum(t.amount) filter (where t.type = 'income'), 0)::bigint as income,
    coalesce(sum(t.amount) filter (where t.type = 'expense'), 0)::bigint as expense
  from generate_series(
    date_trunc('month', current_date) - make_interval(months => greatest(least(_months, 24), 1) - 1),
    date_trunc('month', current_date),
    interval '1 month') as g(m)
  left join public.transactions t
    on t.user_id = (select auth.uid())
   and t.occurred_on >= g.m::date
   and t.occurred_on < (g.m + interval '1 month')::date
  group by g.m
  order by g.m
$$;
revoke execute on function public.monthly_totals(int) from public, anon;
grant execute on function public.monthly_totals(int) to authenticated, service_role;

create or replace function public.category_spend(_month date)
returns table (category_id uuid, name text, total bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select c.id, c.name, sum(t.amount)::bigint as total
  from public.transactions t
  join public.categories c on c.id = t.category_id
  where t.user_id = (select auth.uid())
    and t.type = 'expense'
    and t.occurred_on >= date_trunc('month', _month)::date
    and t.occurred_on < (date_trunc('month', _month) + interval '1 month')::date
  group by c.id, c.name
  order by total desc
$$;
revoke execute on function public.category_spend(date) from public, anon;
grant execute on function public.category_spend(date) to authenticated, service_role;

-- Admin-only summaries.
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'forbidden';
  end if;
  return jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'transactions', (select count(*) from public.transactions),
    'total_income', (select coalesce(sum(amount), 0) from public.transactions where type = 'income'),
    'total_expense', (select coalesce(sum(amount), 0) from public.transactions where type = 'expense'),
    'top_categories', (
      select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select c.name, count(*) as count, sum(t.amount) as total
        from public.transactions t join public.categories c on c.id = t.category_id
        where t.type = 'expense'
        group by c.name order by count(*) desc, sum(t.amount) desc limit 6
      ) x),
    'monthly', (
      select coalesce(jsonb_agg(y order by y.month), '[]'::jsonb) from (
        select date_trunc('month', occurred_on)::date as month,
          coalesce(sum(amount) filter (where type = 'income'), 0) as income,
          coalesce(sum(amount) filter (where type = 'expense'), 0) as expense
        from public.transactions
        where occurred_on >= (date_trunc('month', current_date) - interval '5 months')::date
        group by 1
      ) y)
  );
end;
$$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated, service_role;

create or replace function public.admin_users()
returns table (user_id uuid, display_name text, email text, created_at timestamptz, is_admin boolean, tx_count bigint, total_expense bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'forbidden';
  end if;
  return query
    select p.user_id, p.display_name, p.email, p.created_at,
      exists (select 1 from public.user_roles r where r.user_id = p.user_id and r.role = 'admin'),
      (select count(*) from public.transactions t where t.user_id = p.user_id),
      (select coalesce(sum(t.amount), 0)::bigint from public.transactions t where t.user_id = p.user_id and t.type = 'expense')
    from public.profiles p
    order by p.created_at desc
    limit 500;
end;
$$;
revoke execute on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated, service_role;

-- Sample users so the admin pages have something to show.
insert into public.profiles (user_id, display_name, email, is_demo, created_at) values
  ('00000000-0000-4000-a000-000000000001', 'Siti Rahmawati', 'siti.rahmawati@contoh.id', true, now() - interval '82 days'),
  ('00000000-0000-4000-a000-000000000002', 'Dewi Lestari', 'dewi.lestari@contoh.id', true, now() - interval '64 days'),
  ('00000000-0000-4000-a000-000000000003', 'Ayu Pratiwi', 'ayu.pratiwi@contoh.id', true, now() - interval '47 days'),
  ('00000000-0000-4000-a000-000000000004', 'Nadia Putri', 'nadia.putri@contoh.id', true, now() - interval '31 days'),
  ('00000000-0000-4000-a000-000000000005', 'Rina Wulandari', 'rina.wulandari@contoh.id', true, now() - interval '18 days'),
  ('00000000-0000-4000-a000-000000000006', 'Maya Sari', 'maya.sari@contoh.id', true, now() - interval '6 days');

-- The owner's account is the admin.
insert into public.user_roles (user_id, role)
values ('d5e9563b-5758-4b8f-8842-01600e331d5a', 'admin')
on conflict (user_id, role) do nothing;