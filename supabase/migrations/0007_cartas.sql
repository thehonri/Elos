-- Recados viram cartas: texto maior (até 1000 caracteres).
alter table public.touches drop constraint if exists touches_custom_text_check;
alter table public.touches add constraint touches_custom_text_check check (char_length(custom_text) <= 1000);
