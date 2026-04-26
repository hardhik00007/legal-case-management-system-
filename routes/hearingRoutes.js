const express = require("express");
const { listHearings, createHearing } = require("../controllers/hearingController");
const { verifyToken } = require("../middleware/verifyToken");

const router = express.Router();

router.get("/", verifyToken, listHearings);
router.post("/", verifyToken, createHearing);

module.exports = router;
