# The Bread Bowl Affair

A San Francisco noir riddle chase, built solo in 90 minutes at Supabase Builder Day SF (Dec 10, 2026).

Detective Pierce, a sea lion of Pier 39, chases Polly Grafter, the bandit parrot of Telegraph Hill, across 5 stops before she eats the last sourdough bread bowl on Fisherman's Wharf. Each right answer brings Pierce one step closer; each wrong one costs a bite. 3 steps catches her, 3 bites loses the bowl.

## How Supabase runs it
- **Postgres + RLS**: riddle answers live in an `answers` table the browser can't read. The page calls `check_answer()` (a security-definer function) for each accusation.
- **Edge Function** `banter`: Claude writes Pierce's and Polly's lines live, in character. The Anthropic key is a Supabase secret.
- **Realtime**: every finished case is inserted into `cases`; the "tonight" counter updates live for everyone.

Art generated with Runware (FLUX.1 schnell), `scripts/gen-art.mjs`.
