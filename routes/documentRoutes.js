const express = require("express");
const upload = require("../middleware/upload");
const { uploadDocument } = require("../controllers/documentController");
const { verifyToken } = require("../middleware/verifyToken");

const router = express.Router();

router.post("/", verifyToken, upload.single("file"), uploadDocument);

module.exports = router;
