// Poster key art + brick wall backdrop for the first page. Reads RUNWARE_API_KEY from .env.local.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
const KEY = readFileSync(".env.local", "utf8").match(/^RUNWARE_API_KEY=(.+)$/m)[1].trim();
const POSTER = "vintage 1940s film noir movie poster painting, no text, no letters, no title. In the foreground bottom left, a grave sea lion detective in a rain-soaked trench coat and fedora, holding a glowing brass lantern, stern serious face, lit from below by warm amber light. Looming huge in the sky above him, a menacing bright green parrot with a red head and a tiny black bandit mask, wings spread, clutching a round sourdough bread bowl in its claws. Below, San Francisco at night: Coit Tower on Telegraph Hill, fog rolling in, the Golden Gate Bridge faint in the distance. Deep navy and teal palette with amber and red accents, dramatic painterly brushwork, gold stars";
const WALL = "wet red brick wall at night in a San Francisco alley, a single old iron streetlamp on the left casting a warm amber pool of light on the bricks, rain, puddles reflecting light at the bottom, deep navy shadows, empty center of the wall, painterly storybook illustration, no text, no posters, no people";
const jobs = [
  ...[1, 2, 3].map((v) => ({ name: `poster${v}`, p: POSTER, w: 768, h: 1152, seed: 70 + v })),
  ...[1, 2].map((v) => ({ name: `wall${v}`, p: WALL, w: 1344, h: 768, seed: 90 + v })),
].map((j) => ({ ...j, task: { taskType: "imageInference", taskUUID: randomUUID(), model: "runware:100@1", positivePrompt: j.p, width: j.w, height: j.h, numberResults: 1, outputType: "URL", outputFormat: "PNG", seed: j.seed } }));
const json = await (await fetch("https://api.runware.ai/v1", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` }, body: JSON.stringify(jobs.map((j) => j.task)) })).json();
if (json.errors?.length) console.error(json.errors.map((e) => e.message));
mkdirSync("scratch-scenes", { recursive: true });
for (const j of jobs) { const hit = json.data?.find((d) => d.taskUUID === j.task.taskUUID); if (hit) writeFileSync(`scratch-scenes/${j.name}.png`, Buffer.from(await (await fetch(hit.imageURL)).arrayBuffer())); }
console.log("done");
