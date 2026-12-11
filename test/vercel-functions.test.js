"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const simpleHandler = require("../api/simple-interest");
const compoundHandler = require("../api/compound-interest");
const healthHandler = require("../api/health");

function responseMock() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    setHeader(name, value) { this.headers[name] = value; }
  };
}

test("Vercel simple-interest endpoint returns compatible response fields", () => {
  const res = responseMock();
  simpleHandler({ method: "POST", body: { principal: 10000, rate: 5, time: 2 } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.simpleInterest, 1000);
  assert.equal(res.body.totalAmount, 11000);
});

test("Vercel compound-interest endpoint supports frequency and n alias", () => {
  const res = responseMock();
  compoundHandler({ method: "POST", body: { principal: 10000, rate: 5, time: 2, n: 1 } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.frequency, 1);
  assert.equal(res.body.compoundInterest, 1025);
  assert.equal(res.body.totalAmount, 11025);
});

test("Vercel endpoints preserve validation error contract", () => {
  const res = responseMock();
  simpleHandler({ method: "POST", body: { principal: 0, rate: 5, time: 2 } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, "Validation failed");
  assert.match(res.body.message, /principal must be greater than 0/);
});

test("Vercel endpoint rejects unsupported methods", () => {
  const res = responseMock();
  simpleHandler({ method: "GET", body: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, "POST");
});

test("Vercel health endpoint responds successfully", () => {
  const res = responseMock();
  healthHandler({ method: "GET" }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, "ok");
});
