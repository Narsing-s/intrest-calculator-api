"use strict";

const { ValidationError, compoundInterest } = require("../lib/calculator");

module.exports = function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed", message: "Use POST for this endpoint." });
  }
  try {
    return res.status(200).json(compoundInterest(req.body));
  } catch (error) {
    if (error instanceof ValidationError) {
      return res.status(400).json({ error: "Validation failed", message: error.message });
    }
    console.error("Compound interest calculation failed", error);
    return res.status(500).json({ error: "Internal server error", message: "An unexpected server error occurred." });
  }
};
