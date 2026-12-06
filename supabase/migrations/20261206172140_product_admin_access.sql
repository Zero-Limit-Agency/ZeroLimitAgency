begin;
-- Refuse the cutover until an operator has verified the canonical owner.
do $$ begin
  if exists (select 1 from public.user_roles where role='admin')
     and not exists (select 1 from public.platform_roles r join public.profiles p on p.id=r.profile_id
                     join auth.users u on u.id=p.auth_user_id where r.role='owner') then
    raise exception 'Verify and provision the canonical OWNER before migrating legacy administrators';
  end if;
end $$;

create or replace function public.is_admin_user() returns boolean language sql stable
security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p join public.platform_roles r on r.profile_id=p.id
                 where p.auth_user_id=auth.uid() and r.role='owner');
$$;
revoke all on function public.is_admin_user() from public, anon;
grant execute on function public.is_admin_user() to authenticated;

create table public.product_admin_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  product text not null,
  permissions text[] not null,
  primary key(user_id, product),
  check (cardinality(permissions)>0 and array_position(permissions,null) is null and (
    (product='tv' and 'read'=any(permissions) and permissions <@ array['read','publish','remove','maintenance'])
    or (product='ai' and permissions <@ array['announcements','publish_announcements','support','knowledge','experts','editorial','moderation'])
  ))
);
alter table public.product_admin_access enable row level security;
revoke all on public.product_admin_access from public, anon, authenticated;
grant select,insert,update,delete on public.product_admin_access to service_role;

create function public.set_product_admin_access(actor uuid, target_user uuid, target_product text, grants text[])
returns void language plpgsql security invoker set search_path='' as $$
begin
  perform 1 from public.platform_roles r join public.profiles p on p.id=r.profile_id
    where p.auth_user_id=actor and r.role='owner' for share of r;
  if not found then raise insufficient_privilege; end if;
  if target_product not in ('tv','ai') or grants is null then raise invalid_parameter_value; end if;
  if cardinality(grants)=0 then
    delete from public.product_admin_access where user_id=target_user and product=target_product;
  else
    insert into public.product_admin_access(user_id, product, permissions) values(target_user,target_product,grants)
      on conflict(user_id,product) do update set permissions=excluded.permissions;
  end if;
  insert into public.audit_logs(actor_user_id,actor_role,action,resource_type,resource_id,result,metadata)
    values(actor,'owner','admin.permissions.update','product_admin_access',target_user::text,'success',
           jsonb_build_object('product',target_product,'permissions',grants));
end $$;
revoke all on function public.set_product_admin_access(uuid,uuid,text,text[]) from public,anon,authenticated;
grant execute on function public.set_product_admin_access(uuid,uuid,text,text[]) to service_role;
-- Recheck and lock the live grant after external X verification. Publication and
-- audit commit together, including refreshes of an existing post.
create function public.edit_tv_as_admin(actor uuid, operation text, payload jsonb)
returns text language plpgsql security invoker set search_path='' as $$
declare
  event text := operation;
  target text := payload->>'tweet_id';
  post public.zero_limit_tv_posts;
begin
  perform 1 from public.platform_roles r join public.profiles p on p.id=r.profile_id
    where p.auth_user_id=actor and r.role='owner' for share of r;
  if not found then
    perform 1 from public.product_admin_access where user_id=actor and product='tv'
      and operation=any(permissions) for share;
    if not found then raise insufficient_privilege; end if;
  end if;
  if operation in ('publish','remove') then
    perform pg_advisory_xact_lock(hashtextextended(target,0));
  end if;
  case operation
    when 'publish' then
      post := jsonb_populate_record(null::public.zero_limit_tv_posts,payload);
      insert into public.zero_limit_tv_posts(tweet_id,author_name,excerpt,published_at,verified_at,media_preview,like_count,metadata_verified_at)
        values(post.tweet_id,post.author_name,post.excerpt,post.published_at,post.verified_at,post.media_preview,post.like_count,post.metadata_verified_at)
        on conflict(tweet_id) do nothing;
      if not found then
        event := 'refresh';
        update public.zero_limit_tv_posts set author_name=post.author_name,excerpt=post.excerpt,
          published_at=post.published_at,verified_at=post.verified_at,
          media_preview=case when post.metadata_verified_at is null then media_preview else post.media_preview end,
          like_count=case when post.metadata_verified_at is null then like_count else post.like_count end,
          metadata_verified_at=coalesce(post.metadata_verified_at,metadata_verified_at)
          where tweet_id=target;
      end if;
    when 'remove' then
      delete from public.zero_limit_tv_posts where tweet_id=target;
    when 'maintenance' then
      target := 'tv_maintenance_mode';
      insert into public.global_site_settings(key,settings,updated_by)
        values(target,jsonb_build_object('enabled',(payload->>'enabled')::boolean),actor)
        on conflict(key) do update set settings=excluded.settings,updated_by=actor;
    else raise invalid_parameter_value;
  end case;
  insert into public.audit_logs(actor_user_id,actor_role,action,resource_type,resource_id,result)
    values(actor,'admin','admin.tv.'||event,'zero_limit_tv',target,'success');
  return event;
end $$;
revoke all on function public.edit_tv_as_admin(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.edit_tv_as_admin(uuid,text,jsonb) to service_role;
grant select on public.audit_logs to service_role;
commit;
