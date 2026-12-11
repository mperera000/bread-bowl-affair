// Live, in-character lines from Claude. The Anthropic key is a Supabase secret (ANTHROPIC_API_KEY),
// never sent to the browser. Inputs are whitelisted and clipped so the page can't steer the prompt.
import Anthropic from "npm:@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM = `You write ONE line of dialogue for a comedic noir riddle game set in San Francisco.
Characters, both played completely straight, deadly serious, which is what makes them funny:
- Detective Pierce: a world-weary sea lion detective from Pier 39. Grave, clipped, hard-boiled. Treats a stolen bread bowl like the crime of the century. Has not slept since 1989.
- Polly Grafter: a cherry-headed conure from the wild parrots of Telegraph Hill. Icy, aristocratic, calculating mastermind. Wants the last sourdough bread bowl on Fisherman's Wharf. Speaks of carbs as legacy.
Rules: one line only, at most 22 words, no quotation marks, no stage directions, no emojis, no hashtags. Mention a concrete San Francisco detail when it fits. Never reveal or hint at a riddle answer. Family friendly.`;

const EVENTS = new Set(["right", "wrong", "win", "lose"]);
const clip = (v: unknown, n: number) => String(v ?? "").replace(/[^\p{L}\p{N} '’.,!?-]/gu, "").slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json();
    const event = EVENTS.has(body.event) ? body.event : "wrong";
    const place = clip(body.place, 40);
    const picked = clip(body.picked, 40);
    const solved = Math.max(0, Math.min(5, Number(body.solved) || 0));
    const misses = Math.max(0, Math.min(5, Number(body.misses) || 0));

    const speaker = event === "right" || event === "win" ? "Detective Pierce" : "Polly Grafter";
    const situation = {
      right: `Pierce just solved a riddle at ${place} by picking the ${picked}. Polly started 5 steps ahead; he is now ${5 - solved} step(s) behind her, and the chase ends at her perch on Coit Tower. Pierce speaks.`,
      wrong: `The detective guessed the ${picked} at ${place}, which was WRONG. Polly takes a bite of the bread bowl (${misses} of only 2 bites gone; at 2 the bowl is finished and she wins) and taunts him.`,
      win: `Pierce has caught Polly at ${place} and saved the last bread bowl. Pierce delivers his closing line.`,
      lose: `Polly has eaten the whole bread bowl and escaped from ${place} into the fog. Polly delivers her victory line.`,
    }[event as "right" | "wrong" | "win" | "lose"];

    const res = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      betas: ["server-side-fallback-2026-07-01"],
      // @ts-ignore "default" routes refusals to the right fallback model
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [{ role: "user", content: `${situation}\nWrite ${speaker}'s line.` }],
    });

    if (res.stop_reason === "refusal") throw new Error("refused");
    const line = res.content
      .filter((b: { type: string }) => b.type === "text")
      .map((b: { type: string; text?: string }) => b.text ?? "")
      .join(" ").trim().replace(/^["“]|["”]$/g, "");
    if (!line) throw new Error("empty");

    return Response.json({ speaker, line }, { headers: cors });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500, headers: cors });
  }
});
