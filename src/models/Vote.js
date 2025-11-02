import mongoose from "mongoose";

const voteSchema = new mongoose.Schema({
  sessionCode: { type: String, index: true },
  participantId: { type: String, index: true },
  votes: [{ questionId: String, option: String }]
}, { timestamps: true });

// Ensure one doc per (sessionCode, participantId)
voteSchema.index({ sessionCode: 1, participantId: 1 }, { unique: true });

export default mongoose.model("Vote", voteSchema);
