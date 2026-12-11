// server.js
const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const SPRING_BOOT_API_URL = (process.env.SPRING_BOOT_API_URL || "").replace(/\/$/, "");
const DEFAULT_API_BASE = SPRING_BOOT_API_URL || "https://intrest-calculator-api-jik9pb.5sc6y6-4.usa-e2.cloudhub.io";
const SIMPLE_API = process.env.SIMPLE_API || `${DEFAULT_API_BASE}/api/simple-interest`;
const COMPOUND_API = process.env.COMPOUND_API || `${DEFAULT_API_BASE}/api/compound-interest`;
const UPSTREAM_TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS || 10000);

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-App", "Interest-Calculator-UI");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "16kb", strict: true }));
app.use(express.static(path.join(__dirname, "public"), { etag: true, maxAge: "1h" }));

// Lightweight per-process rate limit for public proxy endpoints.
const windows = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  let entry = windows.get(key);
  if (!entry || now - entry.startedAt >= 60000) {
    entry = { startedAt: now, count: 0 };
    windows.set(key, entry);
  }
  entry.count += 1;
  if (entry.count > 60) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "Too many requests", message: "Please wait one minute before trying again." });
  }
  if (windows.size > 2000) {
    for (const [ip, value] of windows) if (now - value.startedAt >= 60000) windows.delete(ip);
  }
  next();
}
function validate(payload, compound = false) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return "Request body must be a JSON object.";
  const { principal, rate, time } = payload;
  if (![principal, rate, time].every(v => typeof v === "number" && Number.isFinite(v))) return "principal, rate and time must be finite numbers.";
  if (principal <= 0 || principal > 1e12) return "principal must be greater than 0 and no more than 1,000,000,000,000.";
  if (rate < 0 || rate > 100) return "rate must be between 0 and 100.";
  if (time <= 0 || time > 100) return "time must be greater than 0 and no more than 100 years.";
  if (compound) {
    const frequency = payload.frequency ?? payload.n;
    if (!Number.isInteger(frequency) || frequency < 1 || frequency > 365) return "frequency must be an integer between 1 and 365.";
    return null;
  }
  return null;
}
async function callMule(url, body, res) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const raw = await upstream.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: "The calculation service returned an invalid response." }; }
    return res.status(upstream.status).json(data);
  } catch (error) {
    if (error.name === "AbortError") return res.status(504).json({ error: "Upstream timeout", message: "The MuleSoft calculation service did not respond in time." });
    return res.status(502).json({ error: "Upstream unavailable", message: "Unable to reach the MuleSoft calculation service. Please try again." });
  } finally {
    clearTimeout(timeout);
  }
}

app.get("/health", (_req, res) => res.json({
  status: "ok",
  node: process.version,
  integrations: { simpleInterest: Boolean(SIMPLE_API), compoundInterest: Boolean(COMPOUND_API) }
}));

app.post("/api/simple-interest", rateLimit, async (req, res) => {
  const issue = validate(req.body);
  if (issue) return res.status(400).json({ error: "Validation failed", message: issue });
  return callMule(SIMPLE_API, req.body, res);
});

app.post("/api/compound-interest", rateLimit, async (req, res) => {
  const issue = validate(req.body, true);
  if (issue) return res.status(400).json({ error: "Validation failed", message: issue });
  const { principal, rate, time } = req.body;
  const frequency = req.body.frequency ?? req.body.n;
  return callMule(COMPOUND_API, { principal, rate, time, frequency }, res);
});

// Serve the calculator at the root and preserve the legacy /intrest URL (plus correctly spelled /interest).
app.get(["/", "/intrest", "/interest"], (_req, res) =>
  res.sendFile(path.join(__dirname, "public", "index.html"))
);
app.use((req, res) => res.status(404).json({ error: "Not Found", path: req.path }));
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Invalid JSON", message: "Send a valid JSON request body." });
  }
  return res.status(500).json({ error: "Internal server error", message: "An unexpected server error occurred." });
});

app.listen(PORT, () => console.log("Interest Calculator running on port " + PORT));
