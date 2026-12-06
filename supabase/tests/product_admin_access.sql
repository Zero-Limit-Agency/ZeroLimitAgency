-- Run against a disposable migrated Supabase database. All test rows roll back.
begin;
insert into auth.users(id,email) values
 ('21000000-0000-4000-8000-000000000001','owner@example.test'),
 ('21000000-0000-4000-8000-000000000002','manager@example.test');
insert into public.profiles(id,auth_user_id,username,display_name) values
 ('22000000-0000-4000-8000-000000000001','21000000-0000-4000-8000-000000000001','qa_product_owner','Owner');
insert into public.platform_roles(profile_id,role) values ('22000000-0000-4000-8000-000000000001','owner');
set local role service_role;
do $$
declare
  founder uuid := '21000000-0000-4000-8000-000000000001';
  manager uuid := '21000000-0000-4000-8000-000000000002';
  payload jsonb := jsonb_build_object('tweet_id','123','author_name','TV','excerpt','Fixture','verified_at',now(),'published_at',now());
begin
  perform public.set_product_admin_access(founder,manager,'tv',array['read','publish','remove']);
  if public.edit_tv_as_admin(manager,'publish',payload) <> 'publish' then raise exception 'missing new publication'; end if;
  if public.edit_tv_as_admin(manager,'publish',payload) <> 'refresh' then raise exception 'missing refresh'; end if;
  begin
    perform public.edit_tv_as_admin(manager,'maintenance','{"enabled":true}');
    raise exception 'unexpected maintenance access';
  exception when insufficient_privilege then null;
  end;
  perform public.edit_tv_as_admin(manager,'remove',payload);
  perform public.set_product_admin_access(founder,manager,'tv','{}');
  begin
    perform public.edit_tv_as_admin(manager,'publish',payload);
    raise exception 'revoked grant accepted';
  exception when insufficient_privilege then null;
  end;
  if (select count(*) from public.audit_logs where actor_user_id=manager and action like 'admin.tv.%') <> 3 then
    raise exception 'incomplete TV audit';
  end if;
  if has_function_privilege('authenticated','public.edit_tv_as_admin(uuid,text,jsonb)','execute')
    or has_table_privilege('authenticated','public.product_admin_access','select') then
    raise exception 'unexpected client privilege';
  end if;
end $$;
rollback;
