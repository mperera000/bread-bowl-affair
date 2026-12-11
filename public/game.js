// The Bread Bowl Affair: game engine.
// Answers are NOT in this file: Supabase checks each accusation with the check_answer() function.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const { SUPABASE_URL, SUPABASE_ANON_KEY } = window.CONFIG;
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Each riddle: every line fits the answer, each wrong clue fits at least one line and breaks another.
// Hidden layer: the first letters of the lines spell where Polly flies next.
const STOPS = [
  {
    place: "Pier 39", note: "where it began", scene: "s1", hidden: "RETURN", hiddenNote: "Thieves always return to the scene of the crime. She's circling back to gloat at the bakery she robbed.",
    riddle: [
      "Ravenous, I eat the orange span,",
      "Each hill, each tower, whole.",
      "The ships all ring for me at night;",
      "Unpaid, I work all summer long.",
      "Rising suns will make me sorry;",
      "Nothing that I take stays taken.",
    ],
    objs: [
      ["fog", "A bottle of fog", "Grey and thin, drifting inside the bottle. A wisp is slipping out past the cork."],
      ["bell", "A ship's bell", "Brass, green at the edges. Hung where the boats tie up. Its rope is still swinging."],
      ["loaf", "A sourdough loaf", "A round sourdough loaf, still warm. Someone has been at the crust."],
      ["paint", "International Orange paint", "International Orange, the Bridge's own color. Lid off. Brush still wet."],
    ],
  },
  {
    place: "Fisherman's Wharf", note: "the bakery", scene: "s2", hidden: "POWELL", hiddenNote: "Polly's next stop: Powell Street.",
    riddle: [
      "Pulse but no heart, breath but no lungs;",
      "Older than the cable cars.",
      "Weekly I'm fed, yet never full.",
      "Earthquake and fire: the bakers ran with me first.",
      "Leave me hungry and I sour;",
      "Lend a spoonful and I'm still whole.",
    ],
    objs: [
      ["starter", "A jar of sourdough starter", "A heavy glass jar under a cloth. Something pale and lumpy inside. It smells sour."],
      ["flour", "A sack of flour", "A burlap sack tied with string. Floury fingerprints on the side."],
      ["crab", "A Dungeness crab", "A Dungeness crab. Very much alive. Watching you."],
      ["chowder", "A bowl of clam chowder", "Clam chowder in a wooden bowl, still steaming. Somebody left in a hurry."],
    ],
  },
  {
    place: "Powell Street", note: "the turntable", scene: "s3", hidden: "GRANT", hiddenNote: "Polly's next stop: Grant Avenue, Chinatown.",
    riddle: [
      "Gripping something no one sees, I climb.",
      "Ringing, I rarely stop for long.",
      "A humming in the gutter is my horse.",
      "No wheel of mine has ever turned itself.",
      "Turned round by hand, I start again.",
    ],
    objs: [
      ["cablecar", "A cable car", "Red and cream, wooden benches, a brass bell. Waiting on the turntable."],
      ["ferry", "A ferry", "A white ferry at the dock, windows lit. It runs the same route every day."],
      ["bike", "A bicycle", "A bicycle leaned against a post. A bell on the handlebar, rubber grips."],
      ["bus", "A city bus", "A city bus idling at the curb. Its sign reads 30 STOCKTON."],
    ],
  },
  {
    place: "Chinatown", note: "Grant Avenue", scene: "s4", hidden: "UPHILL", hiddenNote: "Polly is heading uphill. Telegraph Hill.",
    riddle: [
      "Unbroken, I keep a secret.",
      "Pressed and folded while still warm,",
      "Half a moon, yet nothing steams.",
      "In a park, not Canton, I was born;",
      "Lucky numbers hide in my belly.",
      "Last at the table, I speak of tomorrow.",
    ],
    objs: [
      ["fortune", "A fortune cookie", "Golden, folded, crisp. A slip of paper peeks out of the fold."],
      ["egg", "An egg", "An egg in a bowl. Smooth shell. Very still."],
      ["dumpling", "A dumpling", "A half-moon dumpling on a bamboo tray. Neatly folded. Delicious."],
      ["lantern", "A paper lantern", "A paper lantern, glowing from inside. It sways in the wind."],
    ],
  },
  {
    place: "Telegraph Hill", note: "Polly's home turf", scene: "s5", hidden: "PERCH", hiddenNote: "Her perch. The tower is where she nests.",
    riddle: [
      "Paid for by a lady who chased fire engines,",
      "Everyone swears I'm shaped like a hose.",
      "Round and white, I watch the bay but warn no ships.",
      "Crowned flat, I leave the points to downtown.",
      "Home to a flock of green outlaws.",
    ],
    objs: [
      ["coit", "A tall white tower", "A tall, round, white tower on top of the hill. Arched windows near the top."],
      ["pyramid", "A pointed pyramid", "A tall, pale tower downtown. It narrows to a very sharp point."],
      ["lighthouse", "A lighthouse", "A small white lighthouse out on the water. Round. Facing the ships."],
      ["hydrant", "A fire hydrant", "A red fire hydrant beside the hilltop path. Short. Freshly painted."],
    ],
  },
];

// Where each clue is painted in its scene: [left%, top%, width%, height%].
const SPOTS = {"s1": {"fog": [11, 8, 14, 74], "bell": [36, 27, 9, 20], "loaf": [38, 54, 25, 34], "paint": [63, 52, 17, 42]}, "s2": {"starter": [19, 43, 13, 28], "flour": [33, 69, 12, 17], "crab": [46, 57, 17, 30], "chowder": [70, 70, 23, 20]}, "s3": {"cablecar": [4, 46, 28, 38], "bus": [35, 64, 10, 16], "ferry": [52, 43, 16, 12], "bike": [65, 56, 31, 40]}, "s4": {"fortune": [0, 56, 24, 29], "egg": [42, 53, 14, 18], "dumpling": [70, 57, 29, 34], "lantern": [76, 9, 19, 41]}, "s5": {"coit": [10, 20, 8, 40], "pyramid": [30, 22, 9, 44], "lighthouse": [72, 46, 9, 16], "hydrant": [87, 62, 11, 35]}};

const BEATS = {
  right: [
    "A green feather on the wet boards, still warm. She's close.",
    "Crumbs on the cobblestones. Fresh. She's slowing down. Carbs are heavy.",
    "A flash of green between the rooftops. Close enough to hear her humming.",
    "Wingbeats overhead. Tired ones. The bowl is heavy, and she is proud.",
    "There. On the tower rail, holding the bowl like a crown. She sees him.",
  ],
  wrong: [
    "Crunch. Polly takes the first bite and does not look back. One bite left.",
    "The last bite. An empty bowl drops into the fog.",
  ],
};

const FALLBACK = {
  right: ["The bread bowl is one step closer to safety. I will not celebrate.", "Another clue. My whiskers do not lie. They never have.", "Justice, like sourdough, takes time to rise."],
  wrong: ["The bread bowl and I have an understanding, Detective.", "You disappoint me. As does this city's parking.", "Every wrong answer is a crumb on my path to glory."],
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

const STEPS = 5;
const BITES = 2;  // a second wrong answer finishes the bowl  // Polly starts 5 steps ahead; every right answer closes one.
function renderHud() {
  const steps = STEPS - S.solved;
  $("dist").textContent = steps <= 0 ? "Caught" : `${steps} step${steps > 1 ? "s" : ""}`;
  $("bowl").innerHTML = [...Array(BITES).keys()].map((i) => `<span class="bite ${i < S.misses ? "gone" : ""}"></span>`).join("");
  document.querySelectorAll(".seg").forEach((s, i) => s.classList.toggle("done", i < S.solved));
  const last = S.misses === BITES - 1;
  document.body.classList.toggle("danger", last);
  $("danger").hidden = !last;
  $("tok-pierce").style.left = `${(S.solved / STEPS) * 100}%`;
  $("tok-pierce").classList.toggle("caught", S.solved >= STEPS);
}

function renderStop() {
  const st = STOPS[S.idx];
  $("stop").innerHTML = `Stop ${S.idx + 1} of 5 · ${st.place}<span>${st.note}</span>`;
  $("evidence").textContent = `Evidence #${S.idx + 1}`;
  $("rnum").textContent = `Riddle ${S.idx + 1} of 5`;
  $("rtext").innerHTML = st.riddle.join("<br>");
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
  const over = S.misses >= BITES || S.idx >= 4;

  $("res-title").textContent = right ? "Correct." : "Wrong.";
  $("res-title").className = `verdict ${right ? "" : "bad"}`;
  $("res-beat").textContent = right ? BEATS.right[S.solved - 1] : BEATS.wrong[S.misses - 1];
  const st = STOPS[S.idx];
  $("res-hidden").innerHTML = `Hidden in the riddle: <b>${st.hidden.split("").join(" ")}</b> <span>${st.hiddenNote}</span>`;
  $("res-next").textContent = over ? "Close the case" : S.misses === BITES - 1 ? "Next stop · last bite" : "Next stop";
  // No waiting: the card opens at once. Claude writes the next line live into the
  // quote under the scene; a pre-written line stands in if the call fails.
  const event = right ? "right" : "wrong";
  const who = right ? "Detective Pierce" : "Polly Grafter";
  clearInterval($("line")._t);
  $("who").textContent = who;
  $("speech").classList.toggle("bad", !right);
  $("line").innerHTML = `<span class="thinking">${right ? "Pierce is choosing his" : "Polly is choosing her"} words…</span>`;
  $("result").hidden = false;
  $("res-next").focus();
  const game = S, turn = (S.turn = (S.turn || 0) + 1);
  // Only the newest answer's line may land; a slow older reply is dropped.
  banter(event, name).then((r) => { if (S === game && S.turn === turn) putLine($("who"), $("line"), $("speech"), r); });
}

async function next() {
  $("result").hidden = true;
  if (S.misses >= BITES || S.idx >= 4) return endGame(S.misses < BITES);
  S.idx++;
  renderStop();
}

async function endGame(won) {
  document.body.classList.remove("danger");
  show("end");
  $("end-title").innerHTML = won ? "Case <em>closed</em>." : "The bowl is <em>gone</em>.";
  $("end-img").src = `art/game/${won ? "pierce" : "polly"}.png`;
  const bites = S.misses ? "one bite missing" : "not a crumb missing";
  $("end-text").textContent = !won
    ? `Polly Grafter finishes the last bite over ${STOPS[S.idx].place} and vanishes into the fog. Somewhere, a sourdough starter weeps.`
    : S.solved === STEPS
      ? "Five for five. Pierce catches Polly on her own perch atop Coit Tower, the bowl untouched. He permits himself two (2) sardines."
      : `Caught on her perch atop Coit Tower, ${bites}. The last bread bowl in San Francisco is safe. Detective Pierce permits himself one (1) sardine.`;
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
  const board = $("live-end");
  const before = board.textContent;
  board.innerHTML = `<div class="bo-head">Box office tonight <i>● live</i></div><div class="bo-n"><b>${won}</b><small>caught Polly</small></div><div class="bo-n"><b>${lost}</b><small>lost the bowl</small></div>`;
  if (before && before !== board.textContent) { board.classList.remove("flash"); void board.offsetWidth; board.classList.add("flash"); }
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
