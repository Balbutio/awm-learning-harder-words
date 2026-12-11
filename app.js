const $ = (selector) => document.querySelector(selector);
const els = {
  setup: $("#setup-screen"),
  practice: $("#practice-screen"),
  finish: $("#finish-screen"),
  form: $("#start-form"),
  set: $("#set-select"),
  count: $("#item-count"),
  note: $("#set-size-note"),
  repeats: $("#repeat-items"),
  wordArea: $("#learning-area"),
  progressLabel: $("#progress-label"),
  progressBar: $("#progress-bar"),
  got: $("#got-it"),
  notSure: $("#not-sure"),
  finishTitle: $("#finish-title"),
  finishResult: $("#finish-result"),
  back: $("#back-to-start")
};

const state = { setIndex: 0, items: [], index: 0, got: 0 };

const currentSet = () => window.PRACTICE_PACKS[state.setIndex];
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const showScreen = (screen) => {
  els.setup.hidden = screen !== "setup";
  els.practice.hidden = screen !== "practice";
  els.finish.hidden = screen !== "finish";
};

function updateSetDefaults() {
  state.setIndex = Number(els.set.value);
  const size = currentSet().items.length;
  els.count.value = size;
  els.repeats.checked = false;
  els.note.textContent = `There are ${size} items in this set`;
}

function buildSession(count, allowRepeats) {
  const source = currentSet().items;
  if (!allowRepeats || count <= source.length) return shuffle(source).slice(0, count);

  if (source.length < 2) return Array(count).fill(source[0]);

  const out = [];
  while (out.length < count) {
    let next = source[Math.floor(Math.random() * source.length)];
    while (next.item === out.at(-1)?.item) {
      next = source[Math.floor(Math.random() * source.length)];
    }
    out.push(next);
  }
  return out;
}

function showWord() {
  const entry = state.items[state.index];
  els.wordArea.innerHTML = `<h1 id="word">${entry.item}</h1>`;
  els.progressLabel.textContent = `Items ${state.index + 1} of ${state.items.length}`;
  els.progressBar.style.width = `${((state.index + 1) / state.items.length) * 100}%`;
}

function nextCard() {
  if (++state.index < state.items.length) showWord();
  else {
    els.finishTitle.textContent = state.got ? "Congratulations!" : "Try again";
    els.finishResult.textContent = `You got ${state.got}`;
    showScreen("finish");
  }
}

window.PRACTICE_PACKS.forEach((set, index) => els.set.add(new Option(set.name, index)));
updateSetDefaults();

els.set.addEventListener("change", updateSetDefaults);
els.count.addEventListener("input", () => {
  if (Number(els.count.value) > currentSet().items.length) els.repeats.checked = true;
});

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const count = Math.min(30, Math.max(5, Number.parseInt(els.count.value, 10) || 5));
  els.count.value = count;
  state.items = buildSession(count, els.repeats.checked);
  state.index = 0;
  state.got = 0;
  showScreen("practice");
  showWord();
});

els.got.addEventListener("click", () => {
  state.got += 1;
  nextCard();
});

els.notSure.addEventListener("click", nextCard);

els.back.addEventListener("click", () => {
  showScreen("setup");
  updateSetDefaults();
});
