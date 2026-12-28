-- Run once in Supabase SQL Editor. No anonymous or authenticated direct access.
create table if not exists public.portfolio_content(
 id integer primary key check(id=1), document jsonb not null, version int not null default 1);
create table if not exists public.portfolio_enquiries(
 id uuid primary key default gen_random_uuid(), created_at timestamptz default now() not null,
 name text not null, email text not null, service text not null, message text not null,
 status text not null default 'New' check(status in ('New','In progress','Replied','Closed')));
create table if not exists public.portfolio_replies(
 id uuid primary key, enquiry uuid not null references public.portfolio_enquiries on delete cascade,
 body text not null, created_at timestamptz default now(), state text default 'Pending');
create table if not exists public.portfolio_limits(
 fingerprint text primary key, hits integer default 1, expires timestamptz not null);
alter table public.portfolio_content enable row level security;
alter table public.portfolio_enquiries enable row level security;
alter table public.portfolio_replies enable row level security;
alter table public.portfolio_limits enable row level security;
revoke all on public.portfolio_content,public.portfolio_enquiries,public.portfolio_replies,public.portfolio_limits from anon,authenticated;
grant all on public.portfolio_content,public.portfolio_enquiries,public.portfolio_replies,public.portfolio_limits to service_role;
create or replace function public.take_portfolio_slot(k text) returns boolean language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 delete from public.portfolio_limits where expires<now();
 insert into public.portfolio_limits(fingerprint,expires) values(k,now()+interval '1 hour')
 on conflict(fingerprint) do update set hits=public.portfolio_limits.hits+1 returning hits into n;
 return n<=6;
end;$$;
revoke all on function public.take_portfolio_slot(text) from public,anon,authenticated;
grant execute on function public.take_portfolio_slot(text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-images','portfolio-images',true,4000000,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
