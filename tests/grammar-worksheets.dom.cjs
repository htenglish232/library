// Optional integration suite. Pass the path to a test-only jsdom installation
// with HT_GRAMMAR_JSDOM if jsdom is not installed in this checkout.
const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { Script } = require("node:vm");
const { JSDOM, VirtualConsole } = require(process.env.HT_GRAMMAR_JSDOM || "jsdom");
const cases = require("./fixtures/grammar-worksheet-answers.json");
const root = join(__dirname, "..");
const grading = readFileSync(join(root, "assets", "grammar-grading.js"), "utf8");
const missingMark = "Em đã viết đúng cấu trúc câu hỏi nhưng cần thêm dấu hỏi (?) ở cuối câu.";
const wrongMark = "Đây là câu hỏi nên em cần sử dụng dấu hỏi (?) thay cho dấu chấm.";

async function openWorksheet(file, clickMode = false) {
  const html = readFileSync(file, "utf8");
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", error => errors.push(error.cause || error));
  const dom = new JSDOM(html, { runScripts: "outside-only", virtualConsole, url: "https://worksheet.invalid/" });
  const win = dom.window;
  if (win.document.readyState !== "complete") await new Promise(resolve => win.addEventListener("load", resolve, { once: true }));
  const context = dom.getInternalVMContext();
  const run = code => new Script(code, { filename: file }).runInContext(context);
  Object.defineProperty(win.HTMLElement.prototype, "innerText", {
    get() { return this.textContent; },
    set(value) { this.textContent = value; },
    configurable: true,
  });
  Object.assign(win, {
    scrollTo() {}, alert() {}, confirm() { return true; },
    speechSynthesis: { speak() {}, cancel() {}, getVoices: () => [] },
    SpeechSynthesisUtterance: class {},
    Chart: class { destroy() {} },
    tailwind: { config: {} },
  });
  win.HTMLElement.prototype.scrollIntoView = function () {};
  win.HTMLCanvasElement.prototype.getContext = function () { return {}; };
  // Seed the worksheet's unmodified mode selection and token shuffling.
  let state = clickMode ? 1 : 1000;
  win.Math.random = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
  try {
    run(grading);
    for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (!/\bsrc\s*=|\btype\s*=/.test(attributes) && body.trim()) run(body);
    }
    win.document.dispatchEvent(new win.Event("DOMContentLoaded", { bubbles: true }));
    win.dispatchEvent(new win.Event("load"));
    assert.deepEqual(errors, []);
    return { dom, win, doc: win.document, run, errors };
  } catch (error) {
    win.close();
    throw error;
  }
}

function call(app, name, ...args) {
  return app.run(name + "(" + args.map(arg => JSON.stringify(arg)).join(",") + ")");
}

function input(app, element, value) {
  element.value = value;
  const inline = element.getAttribute("oninput");
  if (inline) new app.win.Function("event", inline).call(element, new app.win.Event("input"));
  element.dispatchEvent(new app.win.Event("input", { bubbles: true }));
}

function fillFields(app, fields) {
  for (const [id, value] of Object.entries(fields)) {
    if (id.startsWith("@")) {
      const radio = [...app.doc.querySelectorAll('input[type="radio"]')].find(el => el.name === id.slice(1) && el.value === value);
      assert.ok(radio, id + " / " + value);
      radio.checked = true;
    } else {
      const element = app.doc.getElementById(id);
      assert.ok(element, id);
      input(app, element, value);
    }
  }
}

function arrange(app, selector, expected) {
  const normalize = value => value.toLowerCase().replace(/\s+/g, " ").trim();
  for (let rest = normalize(expected); rest;) {
    const choices = [...app.doc.querySelectorAll(selector)].filter(el =>
      !el.classList.contains("disabled") && !el.classList.contains("selected") && el.style.visibility !== "hidden");
    const token = choices.find(el => {
      const word = normalize(el.textContent);
      return word && (rest === word || rest.startsWith(word + " "));
    });
    assert.ok(token, "Missing token for " + rest + " in " + selector);
    const word = normalize(token.textContent);
    if (token.onclick) token.click();
    else app.run(token.getAttribute("onclick"));
    rest = rest.slice(word.length).trim();
  }
}

function fillOtherControls(app, id) {
  if (id === "4/14") {
    for (const q of app.run('questionsDB.filter(q => q.type === "word_order")'))
      arrange(app, "#src-zone-" + q.id + " button", q.canonicalAnswer);
  } else if (id === "4/16") {
    for (const [qid, q] of Object.entries(app.run("QUESTIONS")).filter(([, q]) => q.type === "wo"))
      arrange(app, `button[onclick^="selectWord('${qid}'"]`, q.canonical);
  } else if (id === "5/3") {
    for (const q of app.run("wordsA")) {
      app.run("handleChipClick({stopPropagation(){}}, " + JSON.stringify(q.id) + ")");
      call(app, "handleZoneClick", q.type);
    }
  } else if (id === "5/6") {
    for (const [name, values] of Object.entries({ partA_was: ["I", "he", "she", "it"], partA_were: ["we", "you", "they"] })) {
      for (const el of app.doc.querySelectorAll(`input[name="${name}"]`)) el.checked = values.includes(el.value);
    }
  } else if (id === "5/13") {
    const data = app.run("questionsData");
    data.partA.forEach((q, i) => call(app, "selectOptionAByIdx", i, q.options.indexOf(q.correctAnswer)));
    for (const q of app.run("getWorksheetFlatQuestions()").filter(q => !/^q[AD]/.test(q.id)))
      input(app, app.doc.getElementById("input_" + q.id), q.canonical);
    for (const q of data.partD) arrange(app, "#pool_" + q.id + " button", q.canonicalAnswer);
  } else if (id === "5/14") {
    for (const q of app.run("wordOrderData")) arrange(app, "#bank_" + q.id + " button", q.correctAnswer);
  } else if (id === "5/15") {
    for (const q of app.run("questionsData")) {
      if (q.type === "wordorder") arrange(app, "#bank-zone-" + q.id + " button", q.canonicalAnswer);
      else if (q.type === "choice") {
        fillFields(app, { ["@" + q.id]: q.correctAnswer });
        call(app, "handleSelectChoice", q.id, q.correctAnswer);
      } else input(app, app.doc.getElementById("input-" + q.id), q.canonicalAnswer);
    }
  } else if (id === "5/17") {
    for (const q of app.run('questions.filter(q => q.part === "D")'))
      arrange(app, "#pool-" + q.id + " button", q.canonicalAnswer.replace(/\.$/, ""));
  }
}

function submit(app, entry, total, score) {
  call(app, entry);
  const points = new RegExp(`\\b${score}\\s*/\\s*${total}\\b`);
  const display = [...app.doc.querySelectorAll('[id*="score" i], [id*="result" i]')].map(el => el.textContent).join("\n");
  assert.match(display, points);
  assert.deepEqual(app.errors, []);
}

const options = [
  { name: "canonical" },
  { name: "Unicode spacing, uppercase and curly apostrophes", select: value => Boolean(value),
    change: value => " \u00a0" + value.toUpperCase().replaceAll(" ", "\u202F ").replaceAll("'", "’") + "  " },
  { name: "missing question mark", select: value => value.includes("?"), change: value => value.replaceAll("?", ""), reason: missingMark },
  { name: "period where question mark is required", select: value => value.includes("?"), change: value => value.replaceAll("?", "."), reason: wrongMark },
  { name: "missing contraction apostrophes",
    select: value => /\b[a-z]+n['’]t\b|\b[a-z]+['’](?:m|re|ll)\b|^['’](?:m|s|re)\b/i.test(value),
    change: value => value.replaceAll(/['’]/g, ""), losesPoints: true },
  { name: "blank submission", blank: true },
  { name: "literal markup in feedback", select: value => Boolean(value), change: () => "<em data-worksheet-check>text</em>", safe: true },
];

for (const grade of [4, 5]) {
  const directory = join(root, "grade-" + grade, "Bo_Tro_Ngu_Phap");
  for (const file of readdirSync(directory).filter(file => /\.html$/i.test(file))) {
    const id = grade + "/" + Number(file.match(/^unit_(\d+)/i)[1]);
    const scenario = cases[id];
    test("Grade " + id + " · " + file, async t => {
      assert.ok(scenario, "Add an independent answer fixture for " + id);
      for (const option of options) await t.test(option.name, async () => {
        const app = await openWorksheet(join(directory, file));
        try {
          const { entry, total, fields } = scenario;
          if (!option.blank) {
            fillFields(app, fields);
            fillOtherControls(app, id);
          }
          const controls = option.select ? [...app.doc.querySelectorAll('input[type="text"], textarea')]
            .filter(el => !el.disabled && !el.readOnly && option.select(el.value)) : [];
          if ((option.reason || option.losesPoints) && !controls.length) return;
          controls.forEach(el => input(app, el, option.change(el.value)));

          if (option.safe) {
            call(app, entry);
            assert.equal(app.doc.querySelector("[data-worksheet-check]"), null);
            assert.deepEqual(app.errors, []);
          } else {
            submit(app, entry, total, option.blank ? 0 : total - ((option.reason || option.losesPoints) ? controls.length : 0));
            if (option.reason) assert.equal(app.doc.body.textContent.split(option.reason).length - 1, controls.length);
          }

          if (option.name === "canonical") {
            const reset = ["resetWorksheet", "handleReset", "resetQuiz"].find(name => app.run("typeof " + name) === "function");
            if (reset) call(app, reset);
            else app.doc.getElementById("btnRetry").click();
            assert.deepEqual(app.errors, []);
            submit(app, entry, total, 0);
          }
        } finally {
          app.dom.window.close();
        }
      });
    });
  }
}

async function scenario(id, action, expected) {
  const [grade, unit] = id.split("/").map(Number);
  const directory = join(root, "grade-" + grade, "Bo_Tro_Ngu_Phap");
  const file = readdirSync(directory).find(file => Number(file.match(/^unit_(\d+).*\.html$/i)?.[1]) === unit);
  const app = await openWorksheet(join(directory, file));
  const { entry, total, fields } = cases[id];
  try {
    fillFields(app, fields);
    fillOtherControls(app, id);
    action(app);
    submit(app, entry, total, expected === "full" ? total : total - expected);
  } finally {
    app.dom.window.close();
  }
}

test("Grade 5 Unit 6 grades the pronoun and auxiliary as a pair", async () => {
  await scenario("5/6", app => fillFields(app, { "ans-C5-a2": "I", "ans-C5-a3": "was" }), "full");
  await scenario("5/6", app => fillFields(app, { "ans-C5-a2": "I", "ans-C5-a3": "were" }), 1);
});

test("Grade 4 Unit 12 requires the unsupplied subject and grades both blanks", async () => {
  await scenario("4/12", app => fillFields(app, { ans_12_a: "The cat chases" }), "full");
  await scenario("4/12", app => fillFields(app, { ans_12_a: "chases" }), 1);
  await scenario("4/12", app => fillFields(app, { ans_12_q: "" }), 1);
});

test("Grade 5 Unit 8 accepts British spelling and rejects duplicated forms", async () => {
  await scenario("5/8", app => fillFields(app, { secC_7: "practised" }), "full");
  await scenario("5/8", app => fillFields(app, { secA_2: "cleaned" }), 1);
});

test("Grade 5 Unit 18 accepts valid adverb positions", async () => {
  await scenario("5/18", app => fillFields(app, {
    input_q23: "I write a diary often", input_q24: "Sometimes he is late.", input_q26: "She exercises often",
  }), "full");
});
