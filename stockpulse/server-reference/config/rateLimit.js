// Reference implementation — simple in-memory rate limiter for demo purposes.
// In production, back this with Redis (e.g. @upstash/ratelimit) so it works
// correctly across multiple serverless instances.

function rateLimit({ windowMs, max }) {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.user?.id || req.ip;
    const now = Date.now();
    const record = hits.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    hits.set(key, record);

    if (record.count > max) {
      return res.status(429).json({ error: "Too many requests, please slow down." });
    }
    next();
  };
}

module.exports = { rateLimit };
