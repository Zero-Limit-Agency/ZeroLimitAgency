begin;

create table public.zero_limit_tv_posts (
  tweet_id text primary key check (tweet_id ~ '^[1-9][0-9]{0,19}$'),
  author_name text not null check (length(author_name) between 1 and 100),
  excerpt text not null check (length(excerpt) <= 8000),
  published_at timestamptz not null,
  verified_at timestamptz not null default now()
);

create index zero_limit_tv_posts_publication_idx
  on public.zero_limit_tv_posts (published_at desc, tweet_id desc);

alter table public.zero_limit_tv_posts enable row level security;
revoke all on public.zero_limit_tv_posts from public, anon, authenticated;
grant select, insert, update, delete on public.zero_limit_tv_posts to service_role;

commit;
