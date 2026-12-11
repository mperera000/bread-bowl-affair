// Generates the mockup art with Runware (FLUX.1 schnell).
// Reads RUNWARE_API_KEY from .env.local — never printed, never shipped to the browser.
// Usage: node scripts/gen-art.mjs [a|b]   (no arg = both styles)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = readFileSync(join(root, ".env.local"), "utf8");
const KEY = env.match(/^RUNWARE_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error("RUNWARE_API_KEY missing from .env.local");

const MODEL = "runware:100@1"; // FLUX.1 [schnell]

const STYLES = {
  a: {
    style:
      "vintage ink etching illustration, fine crosshatching, cream ivory linework, deep crimson red background, ornate Victorian storybook engraving, elegant, slightly eerie, whimsical",
    objStyle:
      "single object centered, isolated on plain cream paper background, vintage ink etching, fine crosshatching, black ink on cream, no text",
    items: {
      detective: [768, 1024, "bust portrait of a dignified sea lion detective wearing a tweed deerstalker hat and a caped coat, holding a magnifying glass, whiskers, formal Victorian portrait"],
      parrot: [768, 1024, "bust portrait of a sly bright green parrot with a red head, cherry-headed conure, wearing a tiny black bandit eye mask, clutching a round sourdough bread bowl, mischievous villain, formal Victorian portrait"],
      scene: [1344, 768, "San Francisco Fisherman's Wharf pier at night, wooden docks, sea lions sleeping on floats, Golden Gate Bridge fading into fog in the distance, moody"],
      obj1: [512, 512, "a tall glass apothecary jar filled with swirling grey fog, cork stopper"],
      obj2: [512, 512, "a polished brass cable car bell with a rope pull"],
      obj3: [512, 512, "a round crusty sourdough bread loaf"],
      obj4: [512, 512, "a small paint can of orange paint with a wooden paintbrush resting on top"],
    },
  },
  b: {
    style:
      "dreamy anime storybook painting, deep navy night, glowing gold stars, warm amber lantern glow, teal shadows, painterly brush texture, magical, soft light, slightly eerie",
    objStyle:
      "single object centered, isolated on plain dark navy background, glowing warm amber rim light, dreamy anime storybook painting, no text",
    items: {
      detective: [768, 1024, "dramatic film noir portrait of a grave, world-weary sea lion detective, stern furrowed brow, piercing serious stare straight at the viewer, wet whiskers, rain-soaked trench coat with collar turned up, fedora tilted low, holding a glowing brass lantern, rain, gold stars, dead serious expression, heavy cinematic lighting, movie poster gravitas"],
      parrot: [768, 1024, "dramatic film noir portrait of an icy, calculating bright green parrot with a red head, cherry-headed conure, cold narrow eyes, utterly serious menacing stare, wearing a tiny black silk bandit mask and a tiny black velvet cape, perched on a wrought iron lamppost, one claw resting on a sourdough bread bowl like a treasure, dead serious expression, heavy cinematic lighting, movie poster gravitas"],
      scene: [1344, 768, "San Francisco Telegraph Hill with Coit Tower at night under a starry navy sky, cable car tracks on a steep street, glowing windows, Bay Bridge lights in the distance"],
      obj1: [512, 512, "a classic San Francisco cable car, open-sided wooden car with brass bell, red and cream, running on street rails with no overhead wires and no trolley pole, side view"],
      obj2: [512, 512, "a small white passenger ferry boat"],
      obj3: [512, 512, "a red bicycle"],
      obj4: [512, 512, "a green city bus"],
    },
  },
  game: {
    style:
      "dreamy painterly storybook illustration, deep navy night, glowing gold stars, warm amber lamplight, teal shadows, film noir mood, light rain, no people, no text",
    objStyle:
      "single object centered, isolated on plain dark navy background, glowing warm amber rim light, painterly storybook illustration, no text, no letters",
    items: {
      s1: [1344, 768, "San Francisco Pier 39 at night, wooden docks with sea lions sleeping on floating platforms, thick rolling fog, Golden Gate Bridge towers fading in fog"],
      s2: [1344, 768, "old San Francisco sourdough bakery on Fisherman's Wharf at night, glowing shop window full of round bread loaves, crab stand, wet cobblestones"],
      s3: [1344, 768, "San Francisco Powell Street cable car turntable at night, steep hill street with cable slot rails, Victorian buildings, glowing street lamps"],
      s4: [1344, 768, "San Francisco Chinatown street at night, rows of glowing red paper lanterns strung overhead, ornate pagoda rooftops, rain-wet street"],
      s5: [1344, 768, "Coit Tower on top of Telegraph Hill at night, white fluted cylindrical tower, wild green parrots silhouetted in the trees, starry navy sky, city lights below"],
      r1a: [512, 512, "a tall glass apothecary jar filled with swirling grey fog, cork stopper"],
      r1b: [512, 512, "a polished brass ship bell"],
      r1c: [512, 512, "a round crusty sourdough bread loaf"],
      r1d: [512, 512, "a small paint can of bright orange paint with a brush resting on top"],
      r2a: [512, 512, "a glass jar of bubbling sourdough starter dough with a cloth tied over the top"],
      r2b: [512, 512, "a burlap sack of flour"],
      r2c: [512, 512, "a red Dungeness crab"],
      r2d: [512, 512, "a round sourdough bread bowl filled with clam chowder"],
      r3a: [512, 512, "a classic San Francisco cable car, open-sided wooden car with brass bell, red and cream, side view, no overhead wires, no poles"],
      r3b: [512, 512, "a small white passenger ferry boat"],
      r3c: [512, 512, "a red bicycle"],
      r3d: [512, 512, "a green city bus"],
      r4a: [512, 512, "a single golden fortune cookie with a small slip of blank paper peeking out"],
      r4b: [512, 512, "a single brown chicken egg"],
      r4c: [512, 512, "a steamed dumpling in a small bamboo steamer"],
      r4d: [512, 512, "a glowing red paper lantern"],
      r5a: [512, 512, "a miniature model of Coit Tower, white fluted cylindrical tower"],
      r5b: [512, 512, "a miniature model of the Transamerica Pyramid skyscraper"],
      r5c: [512, 512, "a small white lighthouse"],
      r5d: [512, 512, "a red fire hydrant"],
      pierce: [768, 1024, "dramatic film noir portrait of a grave, world-weary sea lion detective, stern furrowed brow, serious stare, wet whiskers, rain-soaked trench coat with collar up, fedora tilted low, holding a glowing brass lantern, rain, gold stars"],
      polly: [768, 1024, "dramatic film noir portrait of an icy, calculating bright green parrot with a red head, cherry-headed conure, cold narrow eyes, utterly serious stare, tiny black silk bandit mask and tiny black velvet cape, perched on a wrought iron lamppost, one claw on a round sourdough bread bowl"],
    },
  },
};

const which = process.argv[2] ? [process.argv[2]] : Object.keys(STYLES);

for (const s of which) {
  const { style, objStyle, items } = STYLES[s];
  const tasks = Object.entries(items).map(([name, [width, height, subject]]) => ({
    name,
    task: {
      taskType: "imageInference",
      taskUUID: randomUUID(),
      model: MODEL,
      positivePrompt: `${subject}, ${name.startsWith("obj") ? objStyle : style}`,
      width,
      height,
      numberResults: 1,
      outputType: "URL",
      outputFormat: "PNG",
      includeCost: true,
    },
  }));

  const res = await fetch("https://api.runware.ai/v1", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(tasks.map((t) => t.task)),
  });
  const json = await res.json();
  if (json.errors?.length) console.error(`[${s}] errors:`, json.errors.map((e) => `${e.code}: ${e.message}`));

  const outDir = join(root, "public", "art", s);
  mkdirSync(outDir, { recursive: true });
  let cost = 0;
  for (const { name, task } of tasks) {
    const hit = json.data?.find((d) => d.taskUUID === task.taskUUID);
    if (!hit?.imageURL) { console.error(`[${s}] ${name}: no image`); continue; }
    const img = Buffer.from(await (await fetch(hit.imageURL)).arrayBuffer());
    writeFileSync(join(outDir, `${name}.png`), img);
    cost += hit.cost ?? 0;
    console.log(`[${s}] saved ${name}.png`);
  }
  console.log(`[${s}] cost ≈ $${cost.toFixed(4)}`);
}
