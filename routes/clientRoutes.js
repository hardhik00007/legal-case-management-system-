const express = require("express");
const { listClients, createClient } = require("../controllers/clientController");
const { verifyToken } = require("../middleware/verifyToken");

const router = express.Router();

router.get("/", verifyToken, listClients);
router.post("/", verifyToken, createClient);

module.exports = router;
