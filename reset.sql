-- Fresh start. PERMANENT. Keeps users, items, customers, suppliers, bank accounts and settings.
-- Removes bills, payments, expenses, stock history, cash and bank entries and the activity log.
-- Sets all stock counts and opening balances to zero. Bill numbers restart at 1.
select pg_advisory_xact_lock(1);

-- marked as deleted (with the contents wiped) so that open devices drop them too
update public.rec set deleted=true, data=null, rev=nextval('public.rev_seq')
  where kind in ('txns','stockLog','bankTx','audit') and not deleted;

update public.rec set data=data || '{"stock":0,"openQty":0}', rev=nextval('public.rev_seq')
  where kind='items' and not deleted;

update public.rec set data=data || '{"opening":0,"points":0}', rev=nextval('public.rev_seq')
  where kind in ('parties','banks') and not deleted;

update public.rec set data='{}', rev=nextval('public.rev_seq')
  where kind='meta' and id in ('seq','cheques') and not deleted;

select kind, count(*) as remaining from public.rec where not deleted group by kind order by kind;
