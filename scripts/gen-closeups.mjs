// Re-draws a few examine-card close-ups so they match the painted scenes. Reads RUNWARE_API_KEY from .env.local.
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const KEY = readFileSync(".env.local", "utf8").match(/^RUNWARE_API_KEY=(.+)$/m)[1].trim();
const STYLE = "single object centered, on a dark navy background, glowing warm amber rim light, painterly storybook illustration, no text, no letters";
const ITEMS = {
  fog: "a corked glass bottle holding thin wispy translucent grey mist, soft see-through vapor curling out of the top",
  starter: "a tall glass jar of lumpy bubbly beige sourdough starter dough, a cloth tied over the top",
  chowder: "a wooden bowl of creamy clam chowder with clams",
  bell: "an old brass ship's bell with green patina hanging from a short rope",
  loaf: "a round crusty sourdough bread loaf with a scored top",
  paint: "an open paint can of bright international orange paint with a wet brush resting on top",
  flour: "a tied burlap sack of flour, white flour dusting around it",
  crab: "a red-orange dungeness crab with claws raised",
  cablecar: "a classic red and cream wooden san francisco cable car with a brass bell",
  ferry: "a white passenger ferry boat with lit windows on dark water",
  bike: "a vintage bicycle with a handlebar bell and rubber grips",
  bus: "a plain city trolley bus seen from the side, blank destination sign, headlights on",
  fortune: "a single golden folded fortune cookie with a slip of white paper peeking out",
  egg: "a single white egg in a small ceramic bowl",
  dumpling: "a single crescent-shaped pan-fried potsticker dumpling with pleated edge, side view, on a small plate",
  lantern: "a glowing red chinese paper lantern with gold tassel",
  coit: "a short wide fluted white concrete column tower, perfectly flat open top with a ring of arched openings at the top edge, no dome, no roof, no spire, no antenna, standing on a grassy hilltop",
  pyramid: "a tall pale white pyramid shaped skyscraper ending in a sharp point",
  lighthouse: "a small round white lighthouse on a rock with its lamp lit",
  hydrant: "a short red fire hydrant on a cobblestone path",
};
const ONLY = process.argv.slice(2);
const jobs = Object.entries(ITEMS).filter(([n]) => !ONLY.length || ONLY.includes(n)).map(([name, p]) => ({ name, task: { taskType: "imageInference", taskUUID: randomUUID(), model: "runware:100@1", positivePrompt: `${p}, ${STYLE}`, width: 512, height: 512, numberResults: 1, outputType: "URL", outputFormat: "PNG", seed: Number(process.env.SEED || 404) } }));
const json = await (await fetch("https://api.runware.ai/v1", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` }, body: JSON.stringify(jobs.map((j) => j.task)) })).json();
if (json.errors?.length) console.error(json.errors.map((e) => e.message));
for (const j of jobs) { const hit = json.data?.find((d) => d.taskUUID === j.task.taskUUID); if (hit) writeFileSync(`public/art/game/${j.name}.png`, Buffer.from(await (await fetch(hit.imageURL)).arrayBuffer())); }
console.log("done");
