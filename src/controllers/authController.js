import jwt from "jsonwebtoken";
import Organizer from "../models/Organizer.js";

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

export const registerOrganizer = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exists = await Organizer.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const organizer = await Organizer.create({ name, email, password });
    res.status(201).json({
      _id: organizer._id,
      name: organizer.name,
      email: organizer.email,
      token: generateToken(organizer._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const loginOrganizer = async (req, res) => {
  const { email, password } = req.body;
  const organizer = await Organizer.findOne({ email });
  if (organizer && (await organizer.matchPassword(password))) {
    res.json({
      _id: organizer._id,
      name: organizer.name,
      email: organizer.email,
      token: generateToken(organizer._id)
    });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
};
