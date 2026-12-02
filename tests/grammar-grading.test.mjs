import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext, Script } from "node:vm";

const context = {};
runInNewContext(readFileSync(new URL("../assets/grammar-grading.js", import.meta.url), "utf8"), context);
const { matches, reason, feedback } = context.HTGrammar;

test("normalizes width, case, spacing and one terminal statement period", () => {
  assert.ok(matches("  ＳＨＥ\u202Flikes\u00a0  APPLES . ", "She likes apples."));
  assert.ok(matches("She likes apples", "She likes apples."));
  for (const wrong of ["", "\u00a0", "She like apples", "She likes", "Apples she likes", "She likes appels", "She likes apples..", "She likes apples?"]) {
    assert.equal(matches(wrong, "She likes apples."), false, wrong);
  }
});

test("requires the question mark in complete questions but respects printed suffixes", () => {
  const question = "Does she like apples?";
  assert.ok(matches("does she like apples ？", question));
  for (const wrong of ["Does she like apples", "Does she like apples.", "Does she like apples!", "Does she like apples??"]) {
    assert.equal(matches(wrong, question), false, wrong);
  }
  assert.equal(reason("Does she like apples", question), "Em đã viết đúng cấu trúc câu hỏi nhưng cần thêm dấu hỏi (?) ở cuối câu.");
  assert.equal(reason("Does she like apples.", question), "Đây là câu hỏi nên em cần sử dụng dấu hỏi (?) thay cho dấu chấm.");
  assert.equal(reason("Does she likes apples", question).includes("cần thêm dấu hỏi"), false);
  assert.ok(matches("will", "will", { period: false }));
  assert.equal(matches("will.", "will", { period: false }), false);
  assert.equal(matches("", "will", { period: false }), false);
  assert.ok(matches(["Does", "she", "like", "apples?"].join(" "), question));
  const pair = "Is it raining? Yes, it is.";
  assert.ok(matches("Is it raining? Yes, it is", pair));
  assert.equal(matches("Is it raining Yes, it is", pair), false);
  assert.match(reason("Is it raining. Yes, it is", pair), /thay cho dấu chấm/);
});

test("expands allowed contractions in context and preserves apostrophes", () => {
  const options = { contractions: "be", comma: true };
  for (const [short, full] of [
    ["I’m going", "I am going"], ["You’re ready", "You are ready"],
    ["He’s going", "He is going"], ["She’s not coming", "She is not coming"],
    ["She isn’t coming", "She is not coming"], ["We’re going", "We are going"],
    ["They’re not going", "They are not going"], ["They aren’t going", "They are not going"],
    ["Wasn’t", "Was not"], ["Weren’t", "Were not"],
    ["Don’t go", "Do not go"], ["Doesn’t play", "Does not play"], ["Didn’t leave", "Did not leave"],
    ["Won’t go", "Will not go"], ["I’ll go", "I will go"], ["He’ll go", "He will go"],
    ["Can’t read", "Cannot read"], ["Shouldn’t run", "Should not run"], ["Mustn’t enter", "Must not enter"],
  ]) {
    assert.ok(matches(short, full, options), short);
    assert.ok(matches(full, short, options), full);
    assert.equal(matches(short.replace("’", ""), short, options), false, short);
    assert.match(reason(short.replace("’", ""), full, options), /dấu nháy đơn/);
  }
  assert.equal(matches("He's going", "He is going"), false);
  assert.equal(matches("He's gone", "He has gone", options), false);
  assert.equal(matches("Yes, he's", "Yes, he is", options), false);
  assert.equal(matches("Is not she coming?", "Isn't she coming?", options), false);
  assert.ok(matches("No she isn't", "No, she is not.", options));
  assert.equal(matches("Let's eat Grandma", "Let's eat, Grandma", options), false);
});

test("reports identifiable word-order and omission errors and escapes feedback", () => {
  assert.match(reason("She apples likes", "She likes apples."), /trật tự/);
  assert.match(reason("She apples", "She likes apples."), /thiếu từ “likes”/);
  assert.match(reason("What you do tomorrow?", "What will you do tomorrow?"), /thiếu động từ hoặc trợ động từ “will”/);
  assert.match(reason("Does she likes apples?", "Does she like apples?"), /động từ nguyên thể “like”/);
  assert.match(feedback("<b>abc</b>", "abc"), /&lt;b&gt;abc&lt;\/b&gt;/);
});

for (const grade of [4, 5]) {
  const directory = new URL(`../grade-${grade}/Bo_Tro_Ngu_Phap/`, import.meta.url);
  for (const file of readdirSync(directory).filter(file => /\.html$/i.test(file))) {
    test(`Grade ${grade} ${file} loads the grader before its worksheet script`, () => {
      const html = readFileSync(new URL(encodeURIComponent(file), directory), "utf8");
      const loader = '<script src="../../assets/grammar-grading.js"></script>';
      const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
        .filter(match => !/\bsrc\s*=|\btype\s*=/.test(match[1]) && match[2].trim());
      assert.equal(html.split(loader).length, 2);
      assert.ok(scripts.length);
      assert.ok(html.indexOf(loader) < scripts[0].index);
      for (const match of scripts) new Script(match[2], { filename: file });
    });
  }
}
