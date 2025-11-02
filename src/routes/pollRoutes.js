import express from "express";
import { createPoll, getPollByCode, startPoll, stopPoll } from "../controllers/pollController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, createPoll);
router.patch("/:id/start", protect, startPoll);
router.patch("/:id/stop", protect, stopPoll);
router.get("/:code", getPollByCode);

export default router;
