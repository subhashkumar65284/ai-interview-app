import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  createInterview,
  getInterview,
  listInterviews,
  submitAnswer,
  completeInterview,
  abandonInterview,
} from "../controllers/interviewController.js";

const router = Router();

router.use(requireAuth);

router.post("/", createInterview);
router.get("/", listInterviews);
router.get("/:id", getInterview);
router.post("/:id/questions/:order/answer", submitAnswer);
router.post("/:id/complete", completeInterview);
router.post("/:id/abandon", abandonInterview);

export default router;
