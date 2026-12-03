import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/catalog/code/components/toaster/index.tsx", import.meta.url), "utf8");
const code = ts.transpileModule(`${source}\nexport { getSnapshot };`, { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const exports = {};
vm.runInNewContext(code, { exports, require: () => ({}), Date, Promise, Set, Map });
const { toast, getSnapshot } = exports;

test("explicit ids insert, update, and dismiss exactly once", () => {
  let dismissed = 0;
  toast("first", { id: "a" });
  toast.success("updated", { id: "a", onDismiss: () => dismissed++ });
  assert.equal(getSnapshot().length, 1);
  assert.equal(getSnapshot()[0].title, "updated");
  toast.dismiss("a");
  toast.dismiss("a");
  assert.equal(getSnapshot().length, 0);
  assert.equal(dismissed, 1);
});

test("promise toast updates in place on success and failure", async () => {
  let resolve;
  const pending = new Promise((done) => { resolve = done; });
  const result = toast.promise(pending, { loading: "Loading", success: (v) => `Saved ${v}`, error: "Failed" });
  const id = getSnapshot()[0].id;
  assert.equal(getSnapshot()[0].kind, "loading");
  resolve("report");
  assert.equal(await result, "report");
  assert.equal(getSnapshot().length, 1);
  assert.equal(getSnapshot()[0].id, id);
  assert.equal(getSnapshot()[0].title, "Saved report");
  toast.dismiss();
  await assert.rejects(toast.promise(Promise.reject(new Error("network")), { loading: "Loading", success: "Done", error: "Failed" }), /network/);
  assert.equal(getSnapshot()[0].kind, "error");
  toast.dismiss();
});
