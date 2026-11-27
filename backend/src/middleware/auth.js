import jwt from "jsonwebtoken";

// Token check karta hai. Header: Authorization: Bearer <token>
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Login zaroori hai." });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Session khatam ho gaya. Dobara login karein." });
  }
}

// Sirf allowed roles ko aane deta hai.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Is kaam ki ijazat nahi hai." });
    }
    next();
  };
}