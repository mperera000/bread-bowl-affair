// Paints each stop's 4 clues INTO the scene (one image), 3 variants per stop to pick from.
// Reads RUNWARE_API_KEY from .env.local — never printed.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = readFileSync(join(root, ".env.local"), "utf8").match(/^RUNWARE_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error("RUNWARE_API_KEY missing");

const STYLE = "wide establishing shot, dreamy painterly storybook illustration, deep navy night, warm amber lamplight, teal shadows, film noir mood, light rain, each object clearly visible and separate, no people, no text, no letters";

const SCENES = {
  s1: "San Francisco Pier 39 wooden dock at night with fog rolling in, sea lions sleeping on floating platforms in the background, Golden Gate Bridge towers faint in fog. In the foreground along the dock, from left to right: a corked glass jar holding thin wispy translucent grey mist, soft see-through vapor, sitting on a wooden barrel; a large brass ship bell hanging from a wooden post; a round crusty sourdough loaf resting on a wooden crate; and, standing apart on the planks, an open metal paint can filled with liquid bright orange paint and a paintbrush leaning on it",
  s2: "old San Francisco sourdough bakery counter on Fisherman's Wharf at night, glowing shop window behind. On the wooden counter in the foreground, from left to right: a glass jar of sticky beige sourdough starter dough full of bubbles, rising up the jar, cloth tied on top, a burlap sack of flour, a big red Dungeness crab, a round sourdough bread bowl full of clam chowder",
  s3: "San Francisco Powell Street at night on a steep hill, cable slot rails in the street, Victorian houses, glowing street lamps. Spread across the street from left to right: a red and cream wooden cable car on the rails, a green city bus, a red bicycle leaning on a lamp post, and far behind at the bottom of the hill a small white ferry boat on the bay",
  s4: "San Francisco Chinatown street at night, red paper lanterns strung overhead, pagoda rooftops, wet street. On a market stall table in the foreground, from left to right: a single large golden fortune cookie, a brown egg in a small dish, a bamboo steamer with dumplings, a glowing red paper lantern sitting on the table",
  s5: "view from Telegraph Hill at night, starry navy sky, city lights below. From left to right across the skyline: a white fluted cylindrical tower on the hilltop with green parrots in the trees around it, the tall pointed Transamerica Pyramid skyscraper, a small white lighthouse on a rocky island in the bay, and in the foreground on the sidewalk a red fire hydrant",
};

const ONLY = process.argv.slice(2);
const tasks = [];
for (const [name, subject] of Object.entries(SCENES).filter(([n]) => !ONLY.length || ONLY.includes(n))) for (let v = 1; v <= 4; v++)
  tasks.push({ name: `${name}v${v}`, task: { taskType: "imageInference", taskUUID: randomUUID(), model: "runware:100@1",
    positivePrompt: `${subject}, ${STYLE}`, width: 1344, height: 768, numberResults: 1, outputType: "URL", outputFormat: "PNG", seed: 2000 + v * 31 } });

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
