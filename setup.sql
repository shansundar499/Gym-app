-- GymDesk online database. Paste all of this into Supabase > SQL Editor and click Run.
-- Safe to run again: it does not delete data.
create extension if not exists pgcrypto with schema extensions;
create sequence if not exists public.rev_seq;

create table if not exists public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  username text not null unique,
  role text not null check (role in ('super','admin','staff')),
  perms jsonb not null default '[]');
create unique index if not exists one_super on public.profiles(role) where role='super';
create unique index if not exists one_admin on public.profiles(role) where role='admin';

-- every record of the app: one row per item, bill, party and so on
create table if not exists public.rec(
  kind text not null,
  id text not null,
  data jsonb,
  deleted boolean not null default false,
  rev bigint not null,
  born bigint not null default nextval('public.rev_seq'), -- keeps lists in the order things were added
  primary key(kind,id));
create index if not exists rec_rev on public.rec(rev);

create or replace function public.my_role() returns text language sql stable security definer set search_path=public as
$$ select role from profiles where id=auth.uid() $$;

create or replace function public.can(p text) returns boolean language sql stable security definer set search_path=public as
$$ select coalesce((select role in ('super','admin') or perms ? p from profiles where id=auth.uid()),false) $$;

alter table public.profiles enable row level security;
alter table public.rec enable row level security;
drop policy if exists read_profiles on public.profiles;
create policy read_profiles on public.profiles for select to authenticated using (public.my_role() is not null);
drop policy if exists read_rec on public.rec;
create policy read_rec on public.rec for select to authenticated
  using (public.my_role() is not null and (kind<>'audit' or public.my_role() in ('super','admin')));
revoke all on public.profiles, public.rec from anon, authenticated;
grant select on public.profiles, public.rec to authenticated;

create or replace function public.has_users() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles) $$;

-- the very first account becomes the Super Admin
create or replace function public.bootstrap(p_name text, p_user text) returns void language plpgsql security definer set search_path=public as $$
begin
  perform pg_advisory_xact_lock(1);
  if auth.uid() is null or exists(select 1 from profiles) then raise exception 'Already set up'; end if;
  insert into profiles(id,name,username,role) values(auth.uid(),p_name,p_user,'super');
end $$;

create or replace function public.add_user(p_id uuid, p_name text, p_user text, p_role text, p_perms jsonb) returns void language plpgsql security definer set search_path=public as $$
declare me text := my_role();
begin
  if not (me='super' and p_role in ('admin','staff') or me='admin' and p_role='staff') then raise exception 'Not allowed'; end if;
  insert into profiles(id,name,username,role,perms) values(p_id,p_name,p_user,p_role,coalesce(p_perms,'[]'));
end $$;

create or replace function public.edit_user(p_id uuid, p_name text, p_role text, p_perms jsonb, p_pw text) returns void language plpgsql security definer set search_path=public, extensions as $$
declare me text := my_role(); old text;
begin
  select role into old from profiles where id=p_id;
  if old is null or me is null or not (me='super' or me='admin' and (old='staff' or p_id=auth.uid())) then raise exception 'Not allowed'; end if;
  if p_role<>old and not (me='super' and old<>'super' and p_role in ('admin','staff')) then raise exception 'Not allowed'; end if;
  update profiles set name=p_name, role=p_role, perms=coalesce(p_perms,'[]') where id=p_id;
  if coalesce(p_pw,'')<>'' then
    if length(p_pw)<6 then raise exception 'Password needs at least 6 characters'; end if;
    update auth.users set encrypted_password=crypt(p_pw, gen_salt('bf')), updated_at=now() where id=p_id;
  end if;
end $$;

create or replace function public.del_user(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare me text := my_role(); old text;
begin
  select role into old from profiles where id=p_id;
  if p_id=auth.uid() or old is null or old='super' or me is null or not (me='super' or me='admin' and old='staff') then raise exception 'Not allowed'; end if;
  delete from auth.users where id=p_id;
end $$;

-- the only way data is written: checks permissions, keeps stock and bill numbers right when two counters bill at once
create or replace function public.push(ops jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare
  me text := my_role(); adm boolean; op jsonb; k text; i text; d jsonb; old jsonb; was_deleted boolean;
  del boolean; n numeric; renum jsonb := '[]';
begin
  if me is null then raise exception 'Not allowed'; end if;
  adm := me in ('super','admin');
  perform pg_advisory_xact_lock(1);
  for op in select * from jsonb_array_elements(ops) loop
    k := op->>'k'; i := op->>'i'; d := op->'d'; del := coalesce((op->>'del')::boolean,false);
    old := null; was_deleted := null;
    select data, deleted into old, was_deleted from rec where kind=k and id=i;
    if del then
      if k='audit' and me<>'super' then continue; end if;
      if not (adm
          or k in ('parties','items','txns') and can('delete')
          or k in ('banks','bankTx') and can('cash')
          or k in ('units','unitConv','stockLog') and can('stock')
          or k='stockLog' and can('delete')) then raise exception 'You do not have permission to delete'; end if;
      d := case when k='audit' then null else old end; -- a deleted log entry keeps no text
    elsif k='items' then
      if old is null or was_deleted then
        if not can('stock') then raise exception 'You do not have permission to add items'; end if;
      else
        n := coalesce(nullif(old->>'stock','')::numeric,0)
           + coalesce(nullif(d->>'stock','')::numeric,0) - coalesce((op->>'base')::numeric,0);
        if not can('stock') then d := old; end if;
        d := jsonb_set(d,'{stock}',to_jsonb(n));
      end if;
    elsif k='txns' then
      if d->>'type' in ('purchase','purchaseorder','purchasereturn','payout','expense') and not can('purchase') then raise exception 'You do not have permission for purchases'; end if;
      if old is null and exists(select 1 from rec where kind='txns' and not deleted and data->>'type'=d->>'type' and data->>'no'=d->>'no') then
        select coalesce(max((data->>'no')::numeric),0)+1 into n from rec
          where kind='txns' and data->>'type'=d->>'type' and data->>'no' ~ '^[0-9]+$';
        d := jsonb_set(d,'{no}',to_jsonb(n));
        renum := renum || jsonb_build_object('id',i,'no',n);
      end if;
    elsif k in ('banks','bankTx') then
      if not can('cash') then raise exception 'You do not have permission for cash and bank'; end if;
    elsif k in ('units','unitConv','stockLog') then
      if not can('stock') then raise exception 'You do not have permission for stock'; end if;
    elsif k='taxes' then
      if not adm then continue; end if;
    elsif k='audit' then
      if old is not null then continue; end if;
    elsif k='meta' then
      if i='seq' then
        select coalesce(jsonb_object_agg(key,v),'{}') into d from (
          select key, max(value::numeric) v from (
            select * from jsonb_each_text(coalesce(old,'{}')) union all select * from jsonb_each_text(d)) a group by key) b;
      elsif not (adm or i in ('payTypes','cheques','groups') or i='cats' and can('stock') or i='expCats' and can('purchase')) then continue;
      end if;
    elsif k<>'parties' then raise exception 'Unknown record';
    end if;
    insert into rec(kind,id,data,deleted,rev) values(k,i,d,del,nextval('rev_seq'))
      on conflict(kind,id) do update set data=excluded.data, deleted=excluded.deleted, rev=excluded.rev;
  end loop;
  return jsonb_build_object('renumber',renum);
end $$;

revoke execute on function public.my_role(), public.can(text), public.has_users(), public.bootstrap(text,text),
  public.add_user(uuid,text,text,text,jsonb), public.edit_user(uuid,text,text,jsonb,text), public.del_user(uuid), public.push(jsonb) from public, anon;
grant execute on function public.has_users() to anon, authenticated;
grant execute on function public.my_role(), public.can(text), public.bootstrap(text,text), public.add_user(uuid,text,text,text,jsonb),
  public.edit_user(uuid,text,text,jsonb,text), public.del_user(uuid), public.push(jsonb) to authenticated;
