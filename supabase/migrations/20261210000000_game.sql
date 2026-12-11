-- Answers live only here. The browser can call check_answer() but can never read the answers table.
create table public.answers (
  riddle int primary key,
  answer text not null
);
alter table public.answers enable row level security; -- no policies = no direct access

insert into public.answers (riddle, answer) values
  (1, 'fog'), (2, 'starter'), (3, 'cablecar'), (4, 'fortune'), (5, 'coit');

-- Every finished case, for the live "cases solved tonight" counter.
create table public.cases (
  id bigint generated always as identity primary key,
  won boolean not null,
  solved int not null,
  created_at timestamptz not null default now()
);
alter table public.cases enable row level security;
create policy "anyone can read cases" on public.cases for select to anon, authenticated using (true);

create or replace function public.check_answer(p_riddle int, p_choice text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (select 1 from answers where riddle = p_riddle and answer = p_choice);
$$;

create or replace function public.finish_case(p_won boolean, p_solved int)
returns void
language sql
security definer
set search_path = public
as $$
  insert into cases (won, solved) values (p_won, least(greatest(p_solved, 0), 5));
$$;

grant execute on function public.check_answer(int, text) to anon, authenticated;
grant execute on function public.finish_case(boolean, int) to anon, authenticated;

alter publication supabase_realtime add table public.cases;
