// Reference implementation — auth middleware backed by Clerk.
// Swap for Firebase Admin SDK verification if using Firebase Auth instead.

const { clerkClient, getAuth } = require("@clerk/express");

async function requireAuth(req, res, next) {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const user = await clerkClient.users.getUser(userId);
  req.user = { id: userId, email: user.emailAddresses[0]?.emailAddress };
  next();
}

module.exports = { requireAuth };
