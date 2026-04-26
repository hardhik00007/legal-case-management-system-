const mongoose = require("mongoose");
const { Timeline, Case } = require("../models");

async function getTimelineForCase(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid case id." });
    }

    const exists = await Case.exists({ _id: id });
    if (!exists) {
      return res.status(404).json({ message: "Case not found." });
    }

    const timeline = await Timeline.find({ caseId: id })
      .sort({ timestamp: -1 })
      .lean();

    res.json({ timeline });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not fetch timeline." });
  }
}

module.exports = { getTimelineForCase };
