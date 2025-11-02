import express from "express";
import { getResults, submitVote } from "../controllers/voteController.js";

const router = express.Router();
router.post("/", submitVote);
router.get("/:code/results", getResults);

export default router;
