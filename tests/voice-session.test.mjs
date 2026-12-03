import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const source = readFileSync(new URL("../src/catalog/code/components/voice-session/index.tsx", import.meta.url), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const exports = {};
vm.runInNewContext(code, { exports, React, require: (name) => name === "react" ? React : {} });
const { VoiceSession } = exports;

test("reports median latency and over-budget status", () => {
  const turns = [200, 800, 400, 600].map((responseMs, i) => ({ id: String(i), speaker: "agent", text: "Reply", responseMs, latency: { model: responseMs } }));
  const html = renderToStaticMarkup(React.createElement(VoiceSession, { turns, budgetMs: 500, paused: true }));
  assert.match(html, /P50 500 ms/);
  assert.match(html, /100 ms over/);
  assert.match(html, /aria-pressed="true"[^>]*>Resume/);
  assert.match(html, /Answered in 600 ms/);
});

test("renders an empty call without invalid latency values", () => {
  const html = renderToStaticMarkup(React.createElement(VoiceSession, { turns: [], showTranscript: false }));
  assert.match(html, /P50 0 ms/);
  assert.doesNotMatch(html, /NaN|undefined/);
  assert.doesNotMatch(html, /aria-label="Transcript"/);
});
