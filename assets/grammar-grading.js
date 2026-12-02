(function (root) {
  "use strict";

  const negativeForms = {
    "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
    "don't": "do not", "doesn't": "does not", "didn't": "did not", "won't": "will not",
    "can't": "cannot", "shouldn't": "should not", "mustn't": "must not",
  };
  const positiveForms = {
    "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
    "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will",
    "it'll": "it will", "we'll": "we will", "they'll": "they will",
  };
  const beForms = {
    "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is",
    "what's": "what is", "where's": "where is", "who's": "who is", "there's": "there is",
  };

  function text(value) {
    return String(value ?? "")
      .normalize("NFKC")
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[\s\u200B]+/g, " ")
      .trim()
      .toLowerCase()
      .replace(/ +([,.!?;:])/g, "$1")
      .replace(/, */g, ", ");
  }

  function expand(value, mode) {
    return value.replace(/[a-z]+(?:'[a-z]+)?/g, (word, offset) => {
      const before = value.slice(0, offset);
      const after = value.slice(offset + word.length);
      // A contracted affirmative auxiliary cannot stand alone in a short answer.
      if (Object.hasOwn(positiveForms, word) && /^ [a-z]/.test(after)) return positiveForms[word];
      if (mode === "be" && Object.hasOwn(beForms, word) && /^ [a-z]/.test(after)) return beForms[word];
      // Negative inversion needs a separate answer key because “not” moves.
      const startsQuestion = /^ [^?!.]*\?/.test(after) &&
        /^(?:(?:why|where|when|what|how|who) )?$/.test(before);
      if (Object.hasOwn(negativeForms, word) && !startsQuestion) {
        return negativeForms[word];
      }
      return word;
    });
  }

  function normalize(value, { contractions = false, comma = false, exclamation = false, period = true } = {}) {
    let result = text(value).trimEnd();
    if (period) result = result.replace(/(?<=[\p{L}\p{N}"')])\.$/u, "");
    if (exclamation) result = result.replace(/(?<=[\p{L}\p{N}"')])!$/u, "");
    if (comma) result = result.replace(/(^|[?!.] )(yes|no), (?=[a-z])/g, "$1$2 ");
    if (contractions) result = expand(result, contractions);
    return result;
  }

  function matches(value, answers, options) {
    const actual = normalize(value, options);
    return actual !== "" && [answers].flat().some(answer => actual === normalize(answer, options));
  }

  function reason(value, answers, options) {
    const actual = text(value).trimEnd();
    if (!actual) return "Em chưa nhập câu trả lời.";
    const keys = [answers].flat();
    for (const answer of keys) {
      const expected = text(answer).trimEnd();
      if (!expected.includes("?")) continue;
      for (const index of expected.matchAll(/\?/g)) {
        const i = index.index;
        if (matches(actual, expected.slice(0, i) + "." + expected.slice(i + 1), { ...options, period: false })) {
          return "Đây là câu hỏi nên em cần sử dụng dấu hỏi (?) thay cho dấu chấm.";
        }
        if (!/[.?!]$/.test(actual) && matches(actual, expected.slice(0, i) + expected.slice(i + 1), options)) {
          return "Em đã viết đúng cấu trúc câu hỏi nhưng cần thêm dấu hỏi (?) ở cuối câu.";
        }
        if (i !== expected.length - 1 && matches(actual, expected.slice(0, i) + "." + expected.slice(i + 1), options)) {
          return "Đây là câu hỏi nên em cần sử dụng dấu hỏi (?) thay cho dấu chấm.";
        }
        if (i !== expected.length - 1 && matches(actual, expected.slice(0, i) + expected.slice(i + 1), options)) {
          return "Em đã viết đúng cấu trúc câu hỏi nhưng cần thêm dấu hỏi (?) ở cuối câu.";
        }
      }
    }
    const contractions = { ...negativeForms, ...positiveForms, ...(options?.contractions === "be" ? beForms : {}) };
    for (const [short, full] of Object.entries(contractions)) {
      const spelling = short.replace("'", "");
      const word = new RegExp(`\\b${spelling}\\b`, "g");
      if (new RegExp(`\\b${spelling}\\b`).test(actual)) {
        const repaired = actual.replace(word, short);
        if (matches(repaired, keys, options) || (options?.contractions && matches(actual.replace(word, full), keys, options))) {
          return "Dạng rút gọn cần có dấu nháy đơn (').";
        }
      }
    }
    const normalized = normalize(actual, options);
    const words = normalized.match(/[a-z]+(?:'[a-z]+)?/g) || [];
    for (const answer of keys) {
      const expected = normalize(answer, options).match(/[a-z]+(?:'[a-z]+)?/g) || [];
      if (words.length > 1 && words.join(" ") !== expected.join(" ") && [...words].sort().join(" ") === [...expected].sort().join(" ")) {
        return "Các từ đã đủ, nhưng em cần sắp xếp lại đúng trật tự.";
      }
      if (words.length && expected.length === words.length + 1) {
        const missing = expected.find((_, i) => expected.filter((__, j) => i !== j).join(" ") === words.join(" "));
        if (missing) return /^(?:am|is|are|was|were|do|does|did|will|can|may|should|must)$/.test(missing) ?
          `Em còn thiếu động từ hoặc trợ động từ “${missing}”.` : `Em còn thiếu từ “${missing}”.`;
      }
      if (words.length === expected.length) {
        const changes = expected.flatMap((word, i) => word === words[i] ? [] : [i]);
        if (changes.length !== 1) continue;
        const i = changes[0];
        const verb = expected[i];
        const afterAuxiliary = /^(?:do|does|did|will|can|may|should|must|not)$/.test(expected[i - 1])
          || (i > 1 && /^(?:do|does|did|will|can|may|should|must)$/.test(expected[0]) && normalize(answer, options).endsWith("?"));
        if (afterAuxiliary && [verb + "s", verb + "es", verb + "ed", verb + "ing"].includes(words[i])) {
          return `Ở vị trí này, em cần dùng động từ nguyên thể “${verb}”.`;
        }
      }
    }
    return "";
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
  }

  function feedback(value, answers, options) {
    const why = reason(value, answers, options);
    return `<div><strong>Em trả lời:</strong> ${escapeHtml(value) || "(Chưa trả lời)"}</div>`
      + (why ? `<div>${escapeHtml(why)}</div>` : "");
  }

  function selectedValues(container) {
    const fields = container.querySelectorAll('select, input[type="text"]:not([readonly]), input:checked, textarea:not([readonly])');
    const values = Array.from(fields, field =>
      field.tagName === "SELECT" && field.value ? field.selectedOptions[0].text : field.value);
    return values.some(value => value.trim()) ? values.map(value => value || "…").join(" / ") : "";
  }

  root.HTGrammar = Object.freeze({ normalize, matches, reason, escapeHtml, feedback, selectedValues });
})(globalThis);
