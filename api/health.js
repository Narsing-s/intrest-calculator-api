"use strict";

module.exports = function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "Method not allowed" });
  }
  return res.status(200).json({
    status: "ok",
    service: "interest-calculator-vercel",
    runtime: "nodejs"
  });
};
