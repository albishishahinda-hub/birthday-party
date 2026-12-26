create extension if not exists pgcrypto;

create table if not exists public.parties (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 display_name text not null check(char_length(display_name) between 1 and 70),
 reveal_at timestamptz not null,
 room_design jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table if not exists public.gifts (
 id uuid primary key default gen_random_uuid(),
 party_id uuid not null references public.parties(id) on delete cascade,
 sender_name text not null check(char_length(sender_name) between 1 and 60),
 message text not null check(char_length(message) between 1 and 500),
 gift_type text not null,
 appearance jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.parties enable row level security;
alter table public.gifts enable row level security;
revoke all on public.parties from anon, authenticated;
revoke all on public.gifts from anon, authenticated;
grant select,insert,update on public.parties to authenticated;
grant insert on public.gifts to anon,authenticated;

create policy "creator inserts own party" on public.parties for insert to authenticated with check(auth.uid()=owner_id);
create policy "creator reads own party" on public.parties for select to authenticated using(auth.uid()=owner_id);
create policy "creator updates own party" on public.parties for update to authenticated using(auth.uid()=owner_id) with check(auth.uid()=owner_id);

create or replace function public.party_exists(p_party_id uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.parties where id=p_party_id); $$;
grant execute on function public.party_exists(uuid) to anon,authenticated;

create policy "guests submit gifts" on public.gifts for insert to anon,authenticated
with check(public.party_exists(party_id));

create or replace function public.get_public_gifts(p_party_id uuid)
returns table(id uuid,gift_type text,appearance jsonb)
language sql stable security definer set search_path=public
as $$ select g.id,g.gift_type,g.appearance from public.gifts g where g.party_id=p_party_id order by g.created_at; $$;

create or replace function public.get_owner_gifts(p_party_id uuid)
returns table(id uuid,sender_name text,message text,gift_type text,appearance jsonb,created_at timestamptz)
language plpgsql stable security definer set search_path=public
as $$
declare v_owner uuid; v_reveal timestamptz;
begin
 select owner_id,reveal_at into v_owner,v_reveal from public.parties where parties.id=p_party_id;
 if v_owner is null or auth.uid() is null or auth.uid()<>v_owner then raise exception 'غير مصرح'; end if;
 if now()<v_reveal then raise exception 'الرسائل مقفلة حتى الموعد المحدد'; end if;
 return query select g.id,g.sender_name,g.message,g.gift_type,g.appearance,g.created_at from public.gifts g where g.party_id=p_party_id order by g.created_at;
end; $$;

create or replace view public.parties_public as
select id,display_name,room_design,reveal_at from public.parties;
grant select on public.parties_public to anon,authenticated;
grant execute on function public.get_public_gifts(uuid) to anon,authenticated;
grant execute on function public.get_owner_gifts(uuid) to authenticated;
