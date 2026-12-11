// Paints each stop's 4 clues INTO the scene (one image), 3 variants per stop to pick from.
// Reads RUNWARE_API_KEY from .env.local — never printed.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = readFileSync(join(root, ".env.local"), "utf8").match(/^RUNWARE_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error("RUNWARE_API_KEY missing");

const STYLE = "wide establishing shot, digital matte painting, illustrated not photographic, dreamy painterly storybook illustration, deep navy night, warm amber lamplight, teal shadows, film noir mood, light rain, each object clearly visible and separate, no people, no text, no letters";

const SCENES = {
  s1: "wide view of San Francisco Pier 39 at night seen from above the docks, the Golden Gate Bridge far away across the bay half hidden in fog, sea lions on floating docks. Four objects far apart from left to right: an empty-looking clear corked glass bottle with only faint transparent wisps of pale mist drifting inside and curling out of the neck, standing on a barrel; a brass ship's bell hanging from a tall wooden post; exactly one round sourdough loaf on a wooden crate; and in the right foreground, standing alone, an open can of bright orange paint with a brush resting across it",
  s2: "wide view of Fisherman's Wharf at night, the bay and fishing boats behind, a glowing old bakery storefront with a plain blank awning and warm windows, absolutely no signs and no lettering. Spread across the boardwalk in front, far apart from left to right: a tall glass jar of pale lumpy rising bread dough full of bubbles on a barrel, a tied burlap sack of flour, one big red dungeness crab on a crate, and in the right foreground a steaming bowl of clam chowder on a small round table",
  s3: "wide view down steep Powell Street San Francisco at night, cable slot rails in the street, Victorian houses, glowing street lamps, the bay far below. Spread across from left to right: a red and cream wooden cable car on the rails in the left foreground, a city bus halfway down the hill, a small white ferry boat on the bay in the distance, and a red bicycle leaning on a lamp post in the right foreground",
  s4: "wide view down a San Francisco Chinatown street at night, red lanterns strung overhead, pagoda rooftops, no signs and no lettering. Four objects far apart from left to right: one large classic crescent folded fortune cookie with a white paper slip on a market stall at left, one white egg in a small bowl on a wooden crate in the middle, a bamboo steamer of dumplings on a table at right, and one big glowing red paper lantern hanging from a balcony at the top right",
  s5: "view from Telegraph Hill at night, starry navy sky, city lights below. From left to right across the skyline: a white fluted cylindrical tower on the hilltop with green parrots in the trees around it, the tall pointed Transamerica Pyramid skyscraper, a small white lighthouse on a rocky island in the bay, and in the foreground on the sidewalk a red fire hydrant",
};

const ONLY = process.argv.slice(2);
const tasks = [];
for (const [name, subject] of Object.entries(SCENES).filter(([n]) => !ONLY.length || ONLY.includes(n))) for (let v = 1; v <= 4; v++)
  tasks.push({ name: `${name}v${v}`, task: { taskType: "imageInference", taskUUID: randomUUID(), model: "runware:100@1",
    positivePrompt: `${subject}, ${STYLE}`, width: 1344, height: 768, numberResults: 1, outputType: "URL", outputFormat: "PNG", seed: Number(process.env.SEED || 2000) + v * 31 } });

const res = await fetch("https://api.runware.ai/v1", { method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
  body: JSON.stringify(tasks.map((t) => t.task)) });
const json = await res.json();
if (json.errors?.length) console.error(json.errors.map((e) => e.message));
const out = join(root, "scratch-scenes"); mkdirSync(out, { recursive: true });
for (const { name, task } of tasks) {
  const hit = json.data?.find((d) => d.taskUUID === task.taskUUID);
  if (!hit?.imageURL) { console.error(name, "no image"); continue; }
  writeFileSync(join(out, `${name}.png`), Buffer.from(await (await fetch(hit.imageURL)).arrayBuffer()));
}
console.log("saved", tasks.length);
