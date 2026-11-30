-- Personalização: atalhos próprios de cada um, recados com texto livre e mais categorias.

-- Atalhos pessoais (recados, pedidos, cuidados, "hoje eu quero", sintomas). Cada um tem os seus.
create table if not exists public.presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  kind text not null check (kind in ('touch','request','care','want','symptom')),
  label text not null check (char_length(label) between 1 and 140),
  uses int not null default 0,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, kind, label)
);
alter table public.presets enable row level security;
revoke all on public.presets from anon;
drop policy if exists presets_own on public.presets;
create policy presets_own on public.presets for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Recado com texto livre
alter table public.touches add column if not exists custom_text text check (char_length(custom_text) <= 140);
alter table public.touches drop constraint if exists touches_kind_check;
alter table public.touches add constraint touches_kind_check
  check (kind in ('saudade','pensando','bom_dia','orgulho','ronronar','custom'));
alter table public.touches add constraint touches_custom_text_required
  check (kind <> 'custom' or custom_text is not null) not valid;

-- Mais categorias de contexto
alter table public.context_items drop constraint if exists context_items_category_check;
alter table public.context_items add constraint context_items_category_check
  check (category in ('comida','doce','restaurante','filme','serie','musica','lugar','atividade','presente','gesto','irrita','linguagem_amor','outro'));

-- Gatos: histórico simples de cuidados de saúde
alter table public.pets add column if not exists notes text check (char_length(notes) <= 500);

-- Exportar inclui os atalhos
create or replace function public.export_my_data() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'exported_at', now(),
    'profile', (select row_to_json(p) from public.profiles p where user_id = auth.uid()),
    'share_settings', (select row_to_json(s) from public.share_settings s where user_id = auth.uid()),
    'reminders', (select json_agg(r) from public.reminder_settings r where user_id = auth.uid()),
    'cycles', (select json_agg(c) from public.cycles c where user_id = auth.uid()),
    'daily_logs', (select json_agg(d) from public.daily_logs d where user_id = auth.uid()),
    'requests', (select json_agg(r) from public.requests r where auth.uid() in (from_user, to_user)),
    'touches', (select json_agg(t) from public.touches t where auth.uid() in (from_user, to_user)),
    'care_actions', (select json_agg(c) from public.care_actions c where auth.uid() in (by_user, for_user)),
    'context_items', (select json_agg(c) from public.context_items c where created_by = auth.uid()),
    'vault_items', (select json_agg(v) from public.vault_items v where author = auth.uid()),
    'constraints', (select row_to_json(c) from public.constraints c where user_id = auth.uid()),
    'suggestions', (select json_agg(s) from public.suggestions s where for_user = auth.uid()),
    'presets', (select json_agg(p) from public.presets p where user_id = auth.uid())
  )
$$;
