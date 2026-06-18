const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─── protect: verify JWT, attach user to req ─────────────────────────────────
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    console.log("NO USER TOKEN");
    return res.status(401).json({ message: "Not authorized — no token" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "taskify_secret_key",
    );
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res
        .status(401)
        .json({ message: "Not authorized — user no longer exists" });
    }

    next();
  } catch (err) {
    // FIX #8: distinguish expired tokens from invalid tokens for clearer client messaging
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Session expired — please log in again",
        expired: true,
      });
    }
    return res.status(401).json({ message: "Not authorized — token invalid" });
  }
};

// ─── premiumOnly: must come after protect ────────────────────────────────────
const premiumOnly = (req, res, next) => {
  if (req.user?.subscription != "premium") {
    console.log("NO PREMIUM USER SUBSCRIPTION");
    return res
      .status(403)
      .json({ message: "This feature requires a premium subscription" });
  }
  next();
};

module.exports = { protect, premiumOnly };
