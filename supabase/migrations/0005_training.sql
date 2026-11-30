-- Preferência: treina todo dia (o app sugere intensidade, nunca "não treinar").
alter table public.profiles add column if not exists trains_daily boolean not null default false;
grant update (trains_daily) on public.profiles to authenticated;
