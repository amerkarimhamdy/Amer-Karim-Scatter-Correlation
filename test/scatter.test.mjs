import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

const straight = [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }, { x: 4, y: 8 }];
const falling = [{ x: 1, y: 8 }, { x: 2, y: 6 }, { x: 3, y: 4 }, { x: 4, y: 2 }];

test("points read from typed text", () => {
  const p = S.parsePoints("1,2\n3,5\n4,9");
  assert.equal(p.length, 3);
  assert.deepEqual(p[0], { x: 1, y: 2 });
  assert.deepEqual(p[2], { x: 4, y: 9 });
  assert.equal(S.parsePoints("1 2\n3 5").length, 2);
});

test("the means and the covariance", () => {
  close(S.mean([1, 2, 3, 4]), 2.5);
  close(S.covariance(straight), 2.5);
  close(S.covariance(falling), -2.5);
});

test("a perfect straight line has a correlation of one", () => {
  const c = S.correlation(straight);
  close(c.r, 1);
  close(c.rSquared, 1);
  assert.equal(c.direction, "طردي");
  assert.equal(c.strength, "قوي جداً");
  close(c.meanX, 2.5);
  close(c.meanY, 5);
});

test("a falling line has a correlation of minus one", () => {
  const c = S.correlation(falling);
  close(c.r, -1);
  assert.equal(c.direction, "عكسي");
});

test("a real cloud of points", () => {
  const c = S.correlation([{ x: 1, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 5 }, { x: 4, y: 4 }, { x: 5, y: 6 }]);
  close(c.r, 0.9, 1e-9);
  close(c.rSquared, 0.81, 1e-9);
  assert.equal(c.direction, "طردي");
  assert.equal(c.strength, "قوي جداً");
  assert.equal(c.points, 5);
});

test("the least-squares line and what it predicts", () => {
  const line = S.regression(straight);
  close(line.slope, 2);
  close(line.intercept, 0);
  close(S.predict(straight, 5).predicted, 10);
  const other = S.regression([{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 5 }]);
  close(other.slope, 1.5);
  close(other.intercept, 2 / 3, 1e-9);
  assert.equal(other.line, 'y = 1.5x + 0.666667');
});

test("points with no spread cannot be summarised", () => {
  assert.throws(() => S.correlation([{ x: 2, y: 1 }, { x: 2, y: 5 }]), /كل قيم x زي بعضها/);
  assert.throws(() => S.correlation([{ x: 1, y: 3 }, { x: 4, y: 3 }]), /كل قيم y زي بعضها/);
  assert.throws(() => S.regression([{ x: 2, y: 1 }, { x: 2, y: 5 }]), /مفيش خط/);
});

test("what it refuses, and the global for a bare page", () => {
  assert.throws(() => S.parsePoints("1,2"), /نقطتين على الأقل/);
  assert.throws(() => S.parsePoints("1\n2,3"), /لازم يكون x ثم y/);
  assert.throws(() => S.correlation([{ x: 1, y: 2 }, { x: "abc", y: 3 }]), /لازم تكون أرقام/);
  assert.throws(() => S.correlation([null, { x: 1, y: 2 }]), /لازم تكون/);
  assert.throws(() => S.predict(straight, "abc"), /لازم تكون رقم/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, Array: Array, String: String, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.ScatterCorrelation.correlation, "function");
  close(box.ScatterCorrelation.correlation(straight).r, 1);
  close(box.ScatterCorrelation.predict(straight, 5).predicted, 10);
});