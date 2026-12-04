import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/app/library.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
const exports = {};
vm.runInNewContext(outputText, { exports, require: () => ({ isReady: (item) => item.ready, itemKey: (item) => `components/${item.id}` }) });
const { filterLibraryItems } = exports;

const items = [
  { id: "agent-map", name: "Agent Map", access: "pro", ready: true },
  { id: "badge", name: "Badge", access: "free", ready: true },
  { id: "chat", name: "Chat", access: "pro", ready: false },
];
const defaults = { section: "all", access: "all", status: "all", bookmarked: false };
const ids = (results) => Array.from(results, (item) => item.id);

test("catalog access filters combine with status, bookmarks and search", () => {
  assert.deepEqual(ids(filterLibraryItems(items, { ...defaults, access: "free" }, [], "", false)), ["badge"]);
  assert.deepEqual(ids(filterLibraryItems(items, { ...defaults, access: "pro", status: "ready", bookmarked: true }, ["components/agent-map", "components/chat"], "map", false)), ["agent-map"]);
  assert.deepEqual(ids(filterLibraryItems(items, { ...defaults, access: "pro" }, [], "badge", false)), []);
});

test("descending sort does not mutate the supplied catalog order", () => {
  assert.deepEqual(ids(filterLibraryItems(items, defaults, [], "", true)), ["chat", "badge", "agent-map"]);
  assert.deepEqual(ids(items), ["agent-map", "badge", "chat"]);
});
