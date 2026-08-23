do $$
begin
  if exists (select 1 from public.admin_accounts where username = 'Wangyu') then
    if exists (select 1 from public.admin_accounts where username = 'Admin') then
      raise exception 'Cannot rename admin account: username Admin already exists';
    end if;

    update public.admin_accounts
    set username = 'Admin'
    where username = 'Wangyu';
  end if;
end;
$$;
