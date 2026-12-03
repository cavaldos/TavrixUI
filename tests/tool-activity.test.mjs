import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/catalog/code/components/tool-activity/index.tsx", import.meta.url), "utf8");
const code = ts.transpileModule(`${source}\nexport { count, format };`, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const exports = {};
vm.runInNewContext(code, { exports, require: () => ({}) });

test("activity counts reject invalid and negative data", () => {
  assert.equal(exports.count(undefined), 0);
  assert.equal(exports.count(NaN), 0);
  assert.equal(exports.count(-3), 0);
  assert.equal(exports.count(2.6), 3);
});

test("activity totals format small and large values", () => {
  assert.equal(exports.format(1878), "1,878");
  assert.equal(exports.format(128000), "128k");
  assert.equal(exports.format(1290000), "1.29M");
});
