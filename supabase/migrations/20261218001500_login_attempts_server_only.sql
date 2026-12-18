-- Failed sign-in counters are only touched through security definer functions
-- (login_allowed, record_login_failure, clear_login_failures). RLS already
-- hides every row; removing the table grants as well makes direct access fail
-- outright, matching contact_rate_limits.
revoke all on public.login_attempts from anon, authenticated;
