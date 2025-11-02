import jwt from "jsonwebtoken";
import Organizer from "../models/Organizer.js";

export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Not authorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.organizer = await Organizer.findById(decoded.id).select("-password");
    if (!req.organizer) return res.status(401).json({ message: "Organizer not found" });
    next();
  } catch {
    res.status(401).json({ message: "Token invalid" });
  }
};
