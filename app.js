const $ = (selector) => document.querySelector(selector);
const els = {
  setup: $("#setup-screen"),
  practice: $("#practice-screen"),
  finish: $("#finish-screen"),
  form: $("#start-form"),
  set: $("#set-select"),
  count: $("#word-count"),
  note: $("#set-size-note"),
  repeats: $("#repeat-words"),
  wordArea: $("#word-area"),
  progressLabel: $("#progress-label"),
  progressBar: $("#progress-bar"),
  got: $("#got-it"),
  notSure: $("#not-sure"),
  finishTitle: $("#finish-title"),
  finishResult: $("#finish-result"),
  back: $("#back-to-start")
};

const state = { setIndex: 0, words: [], index: 0, got: 0 };

const currentSet = () => window.WORD_SETS[state.setIndex];
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const showScreen = (screen) => {
  els.setup.hidden = screen !== "setup";
  els.practice.hidden = screen !== "practice";
  els.finish.hidden = screen !== "finish";
};

function updateSetDefaults() {
  state.setIndex = Number(els.set.value);
  const size = currentSet().words.length;
  els.count.value = size;
  els.repeats.checked = false;
  els.note.textContent = `There are ${size} words in this set`;
}

function buildSession(count, allowRepeats) {
  const source = currentSet().words;
  if (!allowRepeats || count <= source.length) return shuffle(source).slice(0, count);

  if (source.length < 2) return Array(count).fill(source[0]);

  const out = [];
  while (out.length < count) {
    let next = source[Math.floor(Math.random() * source.length)];
    while (next.word === out.at(-1)?.word) {
      next = source[Math.floor(Math.random() * source.length)];
    }
    out.push(next);
  }
  return out;
}

function showWord() {
  const entry = state.words[state.index];
  els.wordArea.innerHTML = `<h1 id="word">${entry.word}</h1>`;
  els.progressLabel.textContent = `Words ${state.index + 1} of ${state.words.length}`;
  els.progressBar.style.width = `${((state.index + 1) / state.words.length) * 100}%`;
}

function nextCard() {
  if (++state.index < state.words.length) showWord();
  else {
    els.finishTitle.textContent = state.got ? "Congratulations!" : "Try again";
    els.finishResult.textContent = `You got ${state.got} ${state.got === 1 ? "word" : "words"}`;
    showScreen("finish");
  }
}

window.WORD_SETS.forEach((set, index) => els.set.add(new Option(set.name, index)));
updateSetDefaults();

els.set.addEventListener("change", updateSetDefaults);
els.count.addEventListener("input", () => {
  if (Number(els.count.value) > currentSet().words.length) els.repeats.checked = true;
});

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const count = Math.min(20, Math.max(5, Number.parseInt(els.count.value, 10) || 5));
  els.count.value = count;
  state.words = buildSession(count, els.repeats.checked);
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
