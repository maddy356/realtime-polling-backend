import Poll from "../models/Poll.js";
import { generateJoinCode } from "../utils/generateJoinCode.js";

export const createPoll = async (req, res) => {
  try {
    const { title, questions } = req.body; // questions: [{questionText, options: []}]
    const poll = await Poll.create({
      title,
      questions: (questions || []).map(q => ({
        ...q,
        votes: Object.fromEntries((q.options || []).map(opt => [opt, 0]))
      })),
      organizer: req.organizer._id,
      joinCode: generateJoinCode()
    });
    res.status(201).json(poll);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

export const startPoll = async (req, res) => {
  const poll = await Poll.findById(req.params.id);
  if (!poll) return res.status(404).json({ message: "Poll not found" });
  poll.isActive = true;
  await poll.save();
  res.json({ message: "Poll started" });
};

export const stopPoll = async (req, res) => {
  const poll = await Poll.findById(req.params.id);
  if (!poll) return res.status(404).json({ message: "Poll not found" });
  poll.isActive = false;
  await poll.save();
  res.json({ message: "Poll stopped" });
};

export const getPollByCode = async (req, res) => {
  const poll = await Poll.findOne({ joinCode: req.params.code });
  if (!poll) return res.status(404).json({ message: "Poll not found" });
  res.json(poll);
};
