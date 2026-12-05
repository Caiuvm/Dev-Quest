-- =====================================================================
-- DEV QUEST — banco de dados no Supabase
-- Rode este arquivo inteiro UMA vez em: Supabase > SQL Editor > New query > Run.
-- Pode rodar de novo sem quebrar nada (é idempotente).
--
-- O que ele cria:
--   game_states    1 linha por usuário com todo o progresso do jogo (JSON)
--   state_history  cópias de segurança automáticas (até 30 por usuário)
-- Segurança: Row Level Security (RLS). Cada usuário logado só enxerga e
-- altera as PRÓPRIAS linhas. Visitante sem login (papel "anon") não acessa nada.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Tabela principal: o "save" do jogo
-- ---------------------------------------------------------------------
create table if not exists public.game_states (
  user_id           uuid primary key default auth.uid()
                    references auth.users (id) on delete cascade,
  state             jsonb  not null,
  client_updated_at bigint not null default 0,   -- relógio do aparelho que salvou (ms)
  revision          integer not null default 1,  -- sobe 1 a cada gravação (controle de conflito)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint game_states_state_is_object check (jsonb_typeof(state) = 'object'),
  constraint game_states_state_size check (pg_column_size(state) < 2000000)  -- ~2 MB
);

comment on table public.game_states is 'DEV QUEST: progresso completo de cada jogador (1 linha por usuário).';

-- ---------------------------------------------------------------------
-- 2) Histórico: cópias de segurança
-- ---------------------------------------------------------------------
create table if not exists public.state_history (
  id                bigint generated always as identity primary key,
  user_id           uuid not null default auth.uid()
                    references auth.users (id) on delete cascade,
  state             jsonb  not null,
  client_updated_at bigint not null default 0,
  revision          integer,
  reason            text   not null,
  created_at        timestamptz not null default now(),
  constraint state_history_reason check (reason in
    ('auto',             -- cópia automática (no máximo 1 por hora)
     'conflict_local',   -- versão deste aparelho que perdeu um conflito
     'conflict_remote',  -- versão da nuvem que foi sobrescrita num conflito
     'pre_login_local',  -- progresso que estava só no navegador antes do login
     'before_import')),  -- estado da conta antes de importar um backup
  constraint state_history_state_size check (pg_column_size(state) < 2000000)
);

create index if not exists state_history_user_created_idx
  on public.state_history (user_id, created_at desc);

comment on table public.state_history is 'DEV QUEST: cópias de segurança do progresso (até 30 por usuário).';

-- ---------------------------------------------------------------------
-- 3) Gatilhos (triggers): revisão, data e cópia automática
-- ---------------------------------------------------------------------
create or replace function public.game_states_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.user_id    := old.user_id;          -- ninguém troca o dono da linha
  new.created_at := old.created_at;
  new.revision   := old.revision + 1;     -- o servidor é quem conta as revisões
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.game_states_after_update()
returns trigger
language plpgsql
security definer          -- grava o histórico mesmo sem permissão direta
set search_path = ''
as $$
begin
  if old.state is distinct from new.state and not exists (
       select 1 from public.state_history h
        where h.user_id = old.user_id
          and h.reason = 'auto'
          and h.created_at > now() - interval '1 hour') then
    insert into public.state_history (user_id, state, client_updated_at, revision, reason)
    values (old.user_id, old.state, old.client_updated_at, old.revision, 'auto');
  end if;
  return null;
end;
$$;

create or replace function public.state_history_prune()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.state_history
   where user_id = new.user_id
     and id not in (select id from public.state_history
                     where user_id = new.user_id
                     order by created_at desc, id desc
                     limit 30);
  return null;
end;
$$;

drop trigger if exists game_states_before_update on public.game_states;
create trigger game_states_before_update
  before update on public.game_states
  for each row execute function public.game_states_before_update();

drop trigger if exists game_states_after_update on public.game_states;
create trigger game_states_after_update
  after update on public.game_states
  for each row execute function public.game_states_after_update();

drop trigger if exists state_history_prune on public.state_history;
create trigger state_history_prune
  after insert on public.state_history
  for each row execute function public.state_history_prune();

-- Funções de gatilho não devem ser chamadas pela API
revoke all on function public.game_states_before_update() from public, anon, authenticated;
revoke all on function public.game_states_after_update()  from public, anon, authenticated;
revoke all on function public.state_history_prune()       from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 4) Permissões da API (GRANT) — sem isso o Supabase recusa antes do RLS.
--    O papel "anon" (sem login) não recebe nada.
-- ---------------------------------------------------------------------
revoke all on public.game_states   from anon, authenticated;
revoke all on public.state_history from anon, authenticated;

grant select, insert, update on public.game_states   to authenticated;
grant select, insert         on public.state_history to authenticated;

-- ---------------------------------------------------------------------
-- 5) Row Level Security: cada um só vê e mexe no que é seu
-- ---------------------------------------------------------------------
alter table public.game_states   enable row level security;
alter table public.state_history enable row level security;

drop policy if exists "ler o próprio save"      on public.game_states;
drop policy if exists "criar o próprio save"    on public.game_states;
drop policy if exists "alterar o próprio save"  on public.game_states;
drop policy if exists "ler o próprio histórico"   on public.state_history;
drop policy if exists "criar o próprio histórico" on public.state_history;

create policy "ler o próprio save" on public.game_states
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "criar o próprio save" on public.game_states
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "alterar o próprio save" on public.game_states
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "ler o próprio histórico" on public.state_history
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "criar o próprio histórico" on public.state_history
  for insert to authenticated
  with check ((select auth.uid()) = user_id and reason <> 'auto');

-- Pronto. Não existe política de DELETE: pela API ninguém apaga o save.
-- Ao excluir o usuário em Authentication > Users, os dados dele somem junto (on delete cascade).
