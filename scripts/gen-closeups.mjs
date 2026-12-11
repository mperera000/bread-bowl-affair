// Re-draws a few examine-card close-ups so they match the painted scenes. Reads RUNWARE_API_KEY from .env.local.
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const KEY = readFileSync(".env.local", "utf8").match(/^RUNWARE_API_KEY=(.+)$/m)[1].trim();
const STYLE = "single object centered, on a dark navy background, glowing warm amber rim light, painterly storybook illustration, no text, no letters";
const ITEMS = {
  fog: "a corked glass bottle holding thin wispy translucent grey mist, soft see-through vapor curling out of the top",
  starter: "a tall glass jar of lumpy bubbly beige sourdough starter dough, a cloth tied over the top",
  chowder: "a wooden bowl of creamy clam chowder with clams",
};
const jobs = Object.entries(ITEMS).map(([name, p]) => ({ name, task: { taskType: "imageInference", taskUUID: randomUUID(), model: "runware:100@1", positivePrompt: `${p}, ${STYLE}`, width: 512, height: 512, numberResults: 1, outputType: "URL", outputFormat: "PNG", seed: 404 } }));
const json = await (await fetch("https://api.runware.ai/v1", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` }, body: JSON.stringify(jobs.map((j) => j.task)) })).json();
if (json.errors?.length) console.error(json.errors.map((e) => e.message));
for (const j of jobs) { const hit = json.data?.find((d) => d.taskUUID === j.task.taskUUID); if (hit) writeFileSync(`public/art/game/${j.name}.png`, Buffer.from(await (await fetch(hit.imageURL)).arrayBuffer())); }
console.log("done");
