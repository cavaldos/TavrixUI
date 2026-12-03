import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/catalog/code/components/stepper-form/index.tsx", import.meta.url), "utf8");
const file = ts.createSourceFile("index.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const declaration = file.statements.find((node) => ts.isVariableStatement(node) && node.declarationList.declarations.some((item) => item.name.getText(file) === "DEFAULT_STEPS"));
assert.ok(declaration);
const code = ts.transpileModule(`${declaration.getText(file)}\nglobalThis.steps = DEFAULT_STEPS;`, { compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020 } }).outputText;
const context = {};
vm.runInNewContext(code, context);
const [workspace, team] = context.steps;

test("workspace validation requires a name and a valid URL slug", () => {
  assert.equal(workspace.validate({ name: "", slug: "" }).name, "Give your workspace a name");
  assert.equal(workspace.validate({ name: "Studio", slug: "ab" }).slug, "Use at least 3 characters");
  assert.ok(workspace.validate({ name: "Studio", slug: "Bad slug" }).slug);
  assert.equal(workspace.validate({ name: "Studio", slug: "studio-name" }).slug, undefined);
});

test("a pending invitation cannot be silently discarded", () => {
  assert.ok(team.validate({ inviteDraft: "invalid" }).invites);
  assert.equal(team.validate({ inviteDraft: "" }).invites, undefined);
});
