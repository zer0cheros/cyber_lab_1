const { User } = require("../models/index.js");

function readSession(req) {
  const raw = req.cookies?.authSession;
  if (!raw) return null;
  try {
    // decode Base64 -> JSON
    const json = Buffer.from(raw, "base64").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const authChecker = (req, res, next) => {
  const sess = readSession(req);
  if (sess && sess.loggedIn && sess.role === "user") return next();
  return res.status(401).json({ message: "Unauthorized" });
};

const authAdminChecker = (req, res, next) => {
  const sess = readSession(req);
  if (sess && sess.loggedIn && sess.role === "admin") return next();
  return res.status(401).json({ message: "Unauthorized" });
};

const login = async (userEmail, userPassword, res) => {
  const match = await User.findOne({ email: userEmail, password: userPassword });
  if (!match) return false;

  const authSession = { loggedIn: true, role: "user" };
  const base64 = Buffer.from(JSON.stringify(authSession), "utf8").toString("base64");

  // set cookie; tweak options as you need
  res.cookie("authSession", base64)
  return true;
};

module.exports = { authChecker, authAdminChecker, login };
