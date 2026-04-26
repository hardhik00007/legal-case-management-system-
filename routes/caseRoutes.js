const express = require("express");
const {
  getCaseById,
  getAllCases,
  createCase,
  deleteCase,
} = require("../controllers/caseController");
const { getTimelineForCase } = require("../controllers/timelineController");
const { verifyToken } = require("../middleware/verifyToken");

const router = express.Router();

router.get("/", verifyToken, getAllCases);
router.post("/", verifyToken, createCase);
router.get("/:id/timeline", verifyToken, getTimelineForCase);
router.get("/:id", verifyToken, getCaseById);
router.delete("/:id", verifyToken, deleteCase);

module.exports = router;
