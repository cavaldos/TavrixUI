import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function load(path, extra = "") {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const code = ts.transpileModule(`${source}\n${extra}`, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: () => ({}) });
  return exports;
}

const { niceMax } = load("../src/catalog/code/components/trend-chart/index.tsx", "export { niceMax };");
const { week, month } = load("../src/catalog/code/components/trend-chart/demo-data.ts");

test("chart axis rounds up to a readable bound", () => {
  assert.equal(niceMax(0), 1);
  assert.equal(niceMax(435), 500);
  assert.equal(niceMax(581), 600);
  assert.equal(niceMax(1200), 2000);
});

test("preview periods contain synchronized chart values", () => {
  for (const [rows, count] of [[week, 7], [month, 30]]) {
    assert.equal(rows.length, count);
    for (const row of rows) {
      assert.equal(row.length, 6);
      assert.ok(row.slice(1).every(Number.isFinite));
    }
  }
});
