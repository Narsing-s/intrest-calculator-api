const test = require("node:test");
const assert = require("node:assert/strict");

function emi(principal, annualRate, months) {
  const r = annualRate / 1200;
  return r === 0 ? principal / months : principal * r * (1 + r) ** months / ((1 + r) ** months - 1);
}
function sip(monthly, annualRate, months) {
  const r = annualRate / 1200;
  return r === 0 ? monthly * months : monthly * (((1 + r) ** months - 1) / r) * (1 + r);
}
test("zero-interest EMI divides principal evenly", () => assert.equal(emi(120000, 0, 12), 10000));
test("standard EMI calculation is stable", () => assert.ok(Math.abs(emi(500000, 9, 60) - 10379.17) < 0.02));
test("zero-return SIP equals contributions", () => assert.equal(sip(1000, 0, 12), 12000));
test("monthly SIP includes monthly contributions and growth", () => assert.ok(sip(5000, 12, 120) > 5000 * 120));
