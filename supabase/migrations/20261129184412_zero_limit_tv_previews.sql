begin;

set local lock_timeout = '3s';

alter table public.zero_limit_tv_posts
  add column added_at timestamptz,
  add column media_preview jsonb,
  add column like_count bigint check (like_count >= 0),
  add column metadata_verified_at timestamptz;

update public.zero_limit_tv_posts set added_at = verified_at where added_at is null;

alter table public.zero_limit_tv_posts
  alter column added_at set default now(),
  alter column added_at set not null;

create index zero_limit_tv_posts_added_idx
  on public.zero_limit_tv_posts (added_at desc, tweet_id desc);

commit;
