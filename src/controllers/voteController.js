import Poll from "../models/Poll.js";
import Vote from "../models/Vote.js";

// Accept immediately (202) and count right after to simulate async processing
export const submitVote = async (req, res) => {
  const { sessionCode, participantId, votes } = req.body;
  // votes = [{ questionId, option }]

  // 1) Duplicate prevention (one doc per participant per session)
  try {
    await Vote.create({ sessionCode, participantId, votes });
  } catch (e) {
    if (e.code === 11000) {
      return res.status(400).json({ message: "Duplicate vote detected" });
    }
    return res.status(400).json({ message: e.message });
  }

  // 2) Immediate response for responsiveness
  res.status(202).json({ message: "Vote accepted" });

  // 3) Async-style counting and broadcasting (non-blocking for caller)
  const poll = await Poll.findOne({ joinCode: sessionCode });
  if (!poll || !poll.isActive) return;

  votes.forEach(({ questionId, option }) => {
    const q = poll.questions.id(questionId);
    if (!q) return;
    q.votes.set(option, (q.votes.get(option) || 0) + 1);
  });

  await poll.save();
  // Push updates to room via Socket.io
  req.io.to(sessionCode).emit("voteUpdate", {
    joinCode: poll.joinCode,
    questions: poll.questions
  });
};

export const getResults = async (req, res) => {
  const poll = await Poll.findOne({ joinCode: req.params.code });
  if (!poll) return res.status(404).json({ message: "Poll not found" });
  res.json(poll.questions);
};
