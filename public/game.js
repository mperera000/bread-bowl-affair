// The Bread Bowl Affair: game engine.
// Answers are NOT in this file: Supabase checks each accusation with the check_answer() function.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.CONFIG;
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const STOPS = [
  {
    place: "Pier 39", note: "where it began", scene: "s1",
    riddle: "I climb the Bridge but pay no toll;<br>I swallow towers, spire and pole.<br>No feet, yet through the Gate I creep;<br>the horns all moan, the sailors weep.",
    objs: [
      ["fog", "A jar of fog", "Grey, thin, and moving on its own. It keeps trying to get out. It was not here five minutes ago."],
      ["bell", "A ship's bell", "Brass. Rings when the boats come home. It does not climb anything."],
      ["loaf", "A sourdough loaf", "Crusty. Innocent. Probably."],
      ["paint", "International Orange paint", "The Bridge's own color. Paint goes on towers. It does not swallow them."],
    ],
  },
  {
    place: "Fisherman's Wharf", note: "the bakery", scene: "s2",
    riddle: "I'm older than the cable line;<br>they've fed me flour since forty-nine.<br>I have no heart, and yet I live;<br>I rise for every loaf I give.",
    objs: [
      ["starter", "A jar of sourdough starter", "It bubbles. It breathes. It has outlived every baker who fed it."],
      ["flour", "A sack of flour", "Dry, white, and very still. Flour has never risen on its own."],
      ["crab", "A Dungeness crab", "Alive, certainly. Fed flour? Never. Rises? Only to pinch."],
      ["chowder", "A bowl of clam chowder", "Beloved. Steaming. Fed flour? No. Rises? Only the steam."],
    ],
  },
  {
    place: "Powell Street", note: "the turntable", scene: "s3",
    riddle: "No engine purrs inside my chest;<br>a rope beneath the street does the rest.<br>I clang where others honk and beep,<br>and climb the hills too proud and steep.",
    objs: [
      ["cablecar", "A cable car", "Wooden, red and cream. Rings a bell. Grips something under the street."],
      ["ferry", "A ferry", "It floats. San Francisco's hills are notably un-floatable."],
      ["bike", "A bicycle", "Rings, yes. But who pedals it up Nob Hill? No one. No one ever has."],
      ["bus", "A city bus", "It has an engine. It honks. It has never once been proud."],
    ],
  },
  {
    place: "Chinatown", note: "Grant Avenue", scene: "s4",
    riddle: "Crack my shell, you'll find no yolk,<br>just words of fate, a little joke.<br>Born in this city, folded tight,<br>I tell your future after a bite.",
    objs: [
      ["fortune", "A fortune cookie", "Folded. Crisp. Something is written inside. It knows things."],
      ["egg", "An egg", "Crack it and there is a yolk. That is the whole problem with eggs."],
      ["dumpling", "A dumpling", "Folded, yes. But it predicts nothing. Except lunch."],
      ["lantern", "A paper lantern", "Paper and light. No shell. Not edible. Do not bite it."],
    ],
  },
  {
    place: "Telegraph Hill", note: "Polly's home turf", scene: "s5",
    riddle: "A lady loved the firemen's call,<br>and left her gold to build me tall.<br>Some say I'm shaped like a hose's spout;<br>the wild green parrots fly about.",
    objs: [
      ["coit", "A tall white tower", "Fluted, round, and white. A gift to the city. Parrots nest below it."],
      ["pyramid", "A pointed pyramid", "Tall, yes. Shaped like a hose? Only if the hose was a very sharp pencil."],
      ["lighthouse", "A lighthouse", "Built for ships, not firemen. And it lives on an island."],
      ["hydrant", "A fire hydrant", "The firemen's friend. But nobody ever called a hydrant tall."],
    ],
  },
];

// Where each clue is painted in its scene: [left%, top%, width%, height%].
const SPOTS = {"s1": {"fog": [17, 8, 15, 67], "bell": [34, 17, 7, 24], "loaf": [47, 50, 13, 32], "paint": [77, 60, 20, 22]}, "s2": {"starter": [12, 8, 24, 83], "flour": [36, 46, 25, 38], "crab": [60, 54, 11, 28], "chowder": [72, 56, 24, 30]}, "s3": {"cablecar": [5, 51, 26, 34], "bus": [43, 59, 14, 18], "ferry": [72, 40, 18, 15], "bike": [74, 60, 17, 30]}, "s4": {"fortune": [16, 59, 16, 32], "egg": [37, 69, 23, 22], "dumpling": [65, 63, 30, 27], "lantern": [63, 1, 17, 36]}, "s5": {"coit": [10, 20, 8, 40], "pyramid": [30, 22, 9, 44], "lighthouse": [72, 46, 9, 16], "hydrant": [87, 62, 11, 35]}};

const BEATS = {
  right: [
    "A green feather on the wet boards, still warm. She went inland.",
    "Sourdough crumbs in the cable slot. Fresh. She's slowing down. Carbs are heavy.",
    "There. On the lamppost. Masked. Holding the bowl like a crown.",
  ],
  wrong: [
    "A flutter of green above the rooftops. She takes the first bite.",
    "Crunch. The crust gives. Polly does not look back.",
    "The last bite. An empty bowl drops into the fog.",
  ],
};

const FALLBACK = {
  right: ["Correct. The bread bowl is one step closer to safety. I will not celebrate.", "Another clue. My whiskers do not lie. They never have.", "Justice, like sourdough, takes time to rise."],
  wrong: ["Wrong, Detective. The bread bowl and I have an understanding.", "You disappoint me. As does this city's parking.", "Every wrong answer is a crumb on my path to glory."],
  win: ["Polly Grafter, you're under arrest. The bread bowl goes back to the people. Somebody bring me a sardine."],
  lose: ["The bowl is empty, Detective. So is your case file. Telegraph Hill sends its regards."],
};

const $ = (id) => document.getElementById(id);
let S;

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function show(id) { document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("on", s.id === id)); window.scrollTo({ top: 0, behavior: "smooth" }); }

// Claude writes the line live; pre-written lines cover a slow or failed call.
async function banter(event, picked = "") {
  const stop = STOPS[Math.min(S.idx, 4)];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const { data, error } = await sb.functions.invoke("banter", {
      body: { event, place: stop.place, picked, solved: S.solved, misses: S.misses },
      signal: ctrl.signal,
    });
    if (error || !data?.line) throw error || new Error("no line");
    return { who: data.speaker, line: data.line, ai: true };
  } catch {
    return prewritten(event);
  } finally { clearTimeout(timer); }
}

function prewritten(event) {
  const pool = FALLBACK[event];
  return { who: event === "right" || event === "win" ? "Detective Pierce" : "Polly Grafter", line: pool[Math.floor(Math.random() * pool.length)], ai: false };
}

// instant: show the whole line at once (result card); otherwise type it out.
function putLine(whoEl, lineEl, box, r, instant = false) {
  clearInterval(lineEl._t);
  whoEl.textContent = r.who;
  box.classList.toggle("bad", r.who === "Polly Grafter");
  const badge = () => { if (r.ai) lineEl.insertAdjacentHTML("beforeend", ' <span class="ai">written live by Claude</span>'); };
  if (instant) { lineEl.textContent = r.line; badge(); return; }
  lineEl.innerHTML = "";
  let i = 0;
  lineEl._t = setInterval(() => {
    lineEl.textContent = r.line.slice(0, ++i);
    if (i >= r.line.length) { clearInterval(lineEl._t); badge(); }
  }, 18);
}

function renderHud() {
  const steps = 3 - S.solved;
  $("dist").textContent = steps <= 0 ? "Caught" : `${steps} step${steps > 1 ? "s" : ""}`;
  $("bowl").innerHTML = [0, 1, 2].map((i) => `<span class="bite ${i < S.misses ? "gone" : ""}"></span>`).join("");
  document.querySelectorAll(".seg").forEach((s, i) => s.classList.toggle("done", i < S.solved));
  $("tok-pierce").style.left = `${(S.solved / 3) * 100}%`;
  $("tok-pierce").classList.toggle("caught", S.solved >= 3);
}

function renderStop() {
  const st = STOPS[S.idx];
  $("stop").innerHTML = `Stop ${S.idx + 1} of 5 · ${st.place}<span>${st.note}</span>`;
  $("evidence").textContent = `Evidence #${S.idx + 1}`;
  $("rnum").textContent = `Riddle ${S.idx + 1} of 5`;
  $("rtext").innerHTML = st.riddle;
  $("scene").style.setProperty("--bg", `url(art/game/${st.scene}.png)`);
  // Each clue is painted into the scene; an invisible button sits over it.
  const spots = SPOTS[st.scene];
  $("objs").innerHTML = st.objs.map(([id, name], i) => {
    const [x, y, w, h] = spots[id];
    return `<button class="obj" data-id="${id}" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--d:${i * 1}s" aria-label="Examine: ${name}"><span>${name}</span></button>`;
  }).join("");
  $("chips").innerHTML = shuffle(st.objs).map(([id, name]) => `<button data-id="${id}">${name}</button>`).join("");
  renderHud();
}

function openExamine(id) {
  const o = STOPS[S.idx].objs.find((x) => x[0] === id);
  S.selected = o;
  $("ex-img").src = `art/game/${id}.png`; $("ex-img").alt = o[1];
  $("ex-name").textContent = o[1];
  $("ex-text").textContent = o[2];
  $("examine").hidden = false;
  $("ex-accuse").focus();
}

async function accuse() {
  const [id, name] = S.selected;
  $("ex-accuse").disabled = true;
  const { data: right, error } = await sb.rpc("check_answer", { p_riddle: S.idx + 1, p_choice: id });
  $("ex-accuse").disabled = false;
  $("examine").hidden = true;
  if (error) { $("line").textContent = "The radio is down. Try that accusation again."; return; }

  document.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.classList.add(right ? "picked" : "crossed"));
  if (right) S.solved++; else S.misses++;
  renderHud();
  const over = S.solved >= 3 || S.misses >= 3 || S.idx >= 4;

  $("res-title").textContent = right ? "Correct." : "Wrong.";
  $("res-title").className = `verdict ${right ? "" : "bad"}`;
  $("res-beat").textContent = right ? BEATS.right[S.solved - 1] : BEATS.wrong[S.misses - 1];
  $("res-next").textContent = over ? "Close the case" : "Next stop";
  // No waiting: the card opens with a pre-written line, and Claude's live line
  // lands in the speech bubble beside the scene when it's ready.
  const event = right ? "right" : "wrong";
  const quick = prewritten(event);
  putLine($("res-who"), $("res-line"), $("res-line").parentElement, quick, true);
  putLine($("who"), $("line"), $("speech"), quick, true);
  $("result").hidden = false;
  $("res-next").focus();
  const game = S;
  banter(event, name).then((r) => { if (r.ai && S === game) putLine($("who"), $("line"), $("speech"), r); });
}

async function next() {
  $("result").hidden = true;
  if (S.solved >= 3 || S.misses >= 3 || S.idx >= 4) return endGame(S.solved >= 3);
  S.idx++;
  renderStop();
}

async function endGame(won) {
  show("end");
  $("end-title").innerHTML = won ? "Case <em>closed</em>." : "The bowl is <em>gone</em>.";
  $("end-img").src = `art/game/${won ? "pierce" : "polly"}.png`;
  $("end-text").textContent = won
    ? `Caught at ${STOPS[S.idx].place}. The last bread bowl in San Francisco is safe. Detective Pierce permits himself one (1) sardine.`
    : "Polly Grafter vanishes into the fog over Telegraph Hill. Somewhere, a sourdough starter weeps.";
  $("end-line").innerHTML = "";
  sb.rpc("finish_case", { p_won: won, p_solved: S.solved }).then(loadLive);
  const r = await banter(won ? "win" : "lose");
  putLine($("end-who"), $("end-line"), $("end-line").parentElement, r);
}

async function loadLive() {
  const since = new Date(); since.setHours(0, 0, 0, 0);
  const { data } = await sb.from("cases").select("won").gte("created_at", since.toISOString());
  if (!data) return;
  const won = data.filter((c) => c.won).length, lost = data.length - won;
  $("live-intro").innerHTML = `<b>${won}</b> caught her · <b>${lost}</b> lost the bowl`;
  $("live-end").innerHTML = `Tonight: <b>${won}</b> detective${won === 1 ? "" : "s"} caught Polly · <b>${lost}</b> lost the bread bowl`;
}

function start() {
  S = { idx: 0, solved: 0, misses: 0, selected: null };
  $("who").textContent = "Detective Pierce";
  $("line").textContent = "The fog is thick tonight. So is the plot.";
  $("speech").classList.remove("bad");
  renderStop();
  show("game");
}

$("start").onclick = start;
$("start-m").onclick = start;
$("again").onclick = start;
$("chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) openExamine(b.dataset.id); });
$("objs").addEventListener("click", (e) => { const b = e.target.closest(".obj"); if (b) openExamine(b.dataset.id); });
// Pointing at a clue (in the scene or in the list) lights up both its spot and its name.
function light(e, on) {
  const el = e.target.closest("[data-id]");
  if (!el) return;
  document.querySelectorAll(`#objs [data-id="${el.dataset.id}"], #chips [data-id="${el.dataset.id}"]`).forEach((x) => x.classList.toggle("lit", on));
}
for (const box of ["objs", "chips"]) {
  $(box).addEventListener("mouseover", (e) => light(e, true));
  $(box).addEventListener("mouseout", (e) => light(e, false));
  $(box).addEventListener("focusin", (e) => light(e, true));
  $(box).addEventListener("focusout", (e) => light(e, false));
}
$("ex-back").onclick = () => { $("examine").hidden = true; };
$("ex-accuse").onclick = accuse;
$("res-next").onclick = next;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("examine").hidden = true; });

loadLive();
sb.channel("cases").on("postgres_changes", { event: "INSERT", schema: "public", table: "cases" }, loadLive).subscribe();
