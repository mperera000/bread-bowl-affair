// Shared mockup logic: 5 tries, win at 3 solved, lose when tries run out (3 wrong).
// Mockup only — in the real game, answers are checked by Supabase, not in the page.
window.initMockup = ({ answer, rightLines, wrongLines }) => {
  const TRIES = 5, WIN = 3;
  let used = 0, solved = 0, over = false;
  const $ = (s) => document.querySelector(s);
  const tries = $("#tries"), solvedEl = $("#solved"), line = $("#line"), who = $("#who"), banner = $("#banner");

  const render = () => {
    tries.innerHTML = Array.from({ length: TRIES }, (_, i) =>
      `<span class="pip ${i < used ? "used" : ""}"></span>`).join("");
    solvedEl.textContent = `${solved} / ${WIN}`;
  };
  const say = (speaker, text, cls) => {
    who.textContent = speaker;
    line.textContent = text;
    $("#speech").className = `speech ${cls}`;
  };
  const end = (won) => {
    over = true;
    banner.hidden = false;
    banner.querySelector("h2").textContent = won ? "Case closed." : "The bread bowl is gone.";
    banner.querySelector("p").textContent = won
      ? "The last bread bowl in San Francisco is safe. Detective Pierce permits himself one (1) sardine."
      : "Polly Grafter vanishes into the fog. Somewhere, a sourdough starter weeps.";
  };

  document.querySelectorAll(".obj").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (over) return;
      used++;
      if (btn.dataset.id === answer) {
        solved++;
        btn.classList.add("right");
        say("Detective Pierce", rightLines[(solved - 1) % rightLines.length], "good");
        setTimeout(() => btn.classList.remove("right"), 900);
      } else {
        btn.classList.add("wrong");
        say("Polly Grafter", wrongLines[(used - solved - 1) % wrongLines.length], "bad");
        setTimeout(() => btn.classList.remove("wrong"), 600);
      }
      render();
      if (solved >= WIN) end(true);
      else if (used - solved >= TRIES - WIN + 1) end(false);
    });
  });
  banner.querySelector("button").addEventListener("click", () => {
    used = 0; solved = 0; over = false; banner.hidden = true;
    say("Detective Pierce", "Again! The case is still warm.", "");
    render();
  });
  render();
};
