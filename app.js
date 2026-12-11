const $ = (selector) => document.querySelector(selector);
const els = {
  setup: $("#setup-screen"),
  practice: $("#practice-screen"),
  finish: $("#finish-screen"),
  form: $("#start-form"),
  set: $("#set-select"),
  count: $("#item-count"),
  note: $("#set-size-note"),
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
  const set = currentSet();
  const size = set.items.length;
  const defaultCount = Math.min(30, Math.max(5, Number(set.defaultCount) || 10));

  els.count.value = defaultCount;
  els.note.textContent = `There are ${size} items in this set`;
}

function buildSession(count) {
  const source = currentSet().items;
  const allowRepeats = count > source.length;

  if (!allowRepeats) return shuffle(source).slice(0, count);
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
  const isShortSoundChunk = /^[A-Za-z]{2,3}$/.test(entry.item);
  const itemClass = isShortSoundChunk ? "spaced-item" : "";
  const description = entry.description
    ? `<p class="learning-desc">${entry.description}</p>`
    : "";
  const rhyme = entry.rhyme
    ? `<p class="learning-note">${entry.rhyme}</p>`
    : "";
  const supportText = description || rhyme
    ? `<div class="learning-copy">${description}${rhyme}</div>`
    : "";

  els.wordArea.innerHTML = `<div class="learning-main"><h1 id="item" class="${itemClass}">${entry.item}</h1></div>${supportText}`;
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

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const count = Math.min(30, Math.max(5, Number.parseInt(els.count.value, 10) || 5));
  els.count.value = count;
  state.items = buildSession(count);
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
