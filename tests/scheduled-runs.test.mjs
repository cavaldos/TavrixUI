import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import vm from "node:vm";

const source = readFileSync(new URL("../src/catalog/code/components/scheduled-runs/index.tsx", import.meta.url), "utf8");
const file = ts.createSourceFile("index.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const declaration = file.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === "planWeek");
assert.ok(declaration);
const code = ts.transpileModule(declaration.getText(file), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const context = { exports: {} };
vm.runInNewContext(code, context);
const { planWeek } = context.exports;

test("auto-scheduling never overbooks or drops an unplaceable split", () => {
  const tasks = [{ id: "booked", title: "Booked", usage: 80, at: { day: 0, session: 0 } }, { id: "large", title: "Large", usage: 130 }];
  const result = planWeek(tasks, 1, 2, 100, 15);
  assert.equal(result.stack.length, 1);
  assert.equal(result.stack[0].id, "large");
  assert.equal(result.parts.length, 1);
  assert.equal(result.parts[0].usage, 80);
});

test("auto-scheduling respects the current session and keeps split pieces balanced", () => {
  const tasks = [{ id: "large", title: "Large", usage: 110 }];
  const result = planWeek(tasks, 1, 3, 100, 15, { day: 0, session: 1 });
  assert.equal(result.stack.length, 0);
  assert.equal(result.parts.reduce((sum, part) => sum + part.usage, 0), 110);
  assert.ok(result.parts.every((part) => part.session >= 1 && part.usage >= 15 && part.usage <= 100));
});
