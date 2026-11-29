begin;

create schema agency_rate_limit;
revoke all on schema agency_rate_limit from public, anon, authenticated;
grant usage on schema agency_rate_limit to service_role;

create table agency_rate_limit.buckets (
  bucket_key text primary key,
  hits bigint not null,
  expires_at timestamptz not null
);
create index agency_rate_limit_buckets_expiry_idx on agency_rate_limit.buckets (expires_at);
alter table agency_rate_limit.buckets enable row level security;
revoke all on agency_rate_limit.buckets from public, anon, authenticated;
grant select, insert, update, delete on agency_rate_limit.buckets to service_role;

create function public.agency_take_rate_limit(p_key text, p_window_ms integer)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  window_size interval;
  counter bigint;
  expiration timestamptz;
begin
  if p_key is null or char_length(p_key) not between 1 and 256 or p_key ~ '[^a-zA-Z0-9:_-]' or
     p_window_ms is null or p_window_ms not between 1 and 86400000 then
    raise exception 'Invalid rate limit key or window' using errcode = '22023';
  end if;

  window_size := p_window_ms * interval '1 millisecond';
  insert into agency_rate_limit.buckets as existing (bucket_key, hits, expires_at)
  values (p_key, 1, clock_timestamp() + window_size)
  on conflict (bucket_key) do update
  set hits = case when existing.expires_at <= excluded.expires_at - window_size
                  then 1 else existing.hits + 1 end,
      expires_at = case when existing.expires_at <= excluded.expires_at - window_size
                       then excluded.expires_at else existing.expires_at end
  returning hits, expires_at into counter, expiration;

  -- Clean up a bounded batch without scheduling a recurring job or locking active counters.
  delete from agency_rate_limit.buckets
  where bucket_key in (
    select bucket_key from agency_rate_limit.buckets
    where expires_at <= statement_timestamp() and bucket_key <> p_key
    order by expires_at limit 20
    for update skip locked
  );

  return jsonb_build_array(counter, greatest(0, least(p_window_ms,
    ceil(extract(epoch from expiration - clock_timestamp()) * 1000)::integer)));
end;
$$;

revoke all on function public.agency_take_rate_limit(text, integer) from public, anon, authenticated;
grant execute on function public.agency_take_rate_limit(text, integer) to service_role;

commit;
