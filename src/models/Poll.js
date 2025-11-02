import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  // vote counts keyed by option string
  votes: { type: Map, of: Number, default: {} }
}, { _id: true }); // keep _id for questionId reference

const pollSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: "Organizer", required: true },
  joinCode: { type: String, unique: true, required: true },
  isActive: { type: Boolean, default: false },
  questions: [questionSchema]
}, { timestamps: true });

export default mongoose.model("Poll", pollSchema);
