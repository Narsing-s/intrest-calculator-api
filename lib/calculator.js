"use strict";

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

function validate(payload, compound = false) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return "Request body must be a JSON object.";
  }
  const { principal, rate, time } = payload;
  if (![principal, rate, time].every(v => typeof v === "number" && Number.isFinite(v))) {
    return "principal, rate and time must be finite numbers.";
  }
  if (principal <= 0 || principal > 1e12) {
    return "principal must be greater than 0 and no more than 1,000,000,000,000.";
  }
  if (rate < 0 || rate > 100) return "rate must be between 0 and 100.";
  if (time <= 0 || time > 100) {
    return "time must be greater than 0 and no more than 100 years.";
  }
  if (compound) {
    const frequency = payload.frequency ?? payload.n;
    if (!Number.isInteger(frequency) || frequency < 1 || frequency > 365) {
      return "frequency must be an integer between 1 and 365.";
    }
  }
  return null;
}

function simpleInterest(payload) {
  const issue = validate(payload);
  if (issue) throw new ValidationError(issue);
  const { principal, rate, time } = payload;
  const interest = principal * rate * time / 100;
  return {
    principal,
    rate,
    time,
    simpleInterest: interest,
    totalAmount: principal + interest
  };
}

function compoundInterest(payload) {
  const issue = validate(payload, true);
  if (issue) throw new ValidationError(issue);
  const { principal, rate, time } = payload;
  const frequency = payload.frequency ?? payload.n;
  const total = principal * Math.pow(1 + rate / (100 * frequency), frequency * time);
  return {
    principal,
    rate,
    time,
    frequency,
    compoundInterest: total - principal,
    totalAmount: total
  };
}

module.exports = { ValidationError, validate, simpleInterest, compoundInterest };
