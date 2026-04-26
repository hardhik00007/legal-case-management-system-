const mongoose = require("mongoose");
const { Hearing, Case } = require("../models");
const { addTimelineEntry } = require("../helpers/timeline");

async function listHearings(req, res) {
  try {
    const { caseId } = req.query;

    if (!caseId) {
      return res.status(400).json({ message: "caseId query parameter is required." });
    }

    if (!mongoose.isValidObjectId(caseId)) {
      return res.status(400).json({ message: "Invalid caseId." });
    }

    const exists = await Case.exists({ _id: caseId });
    if (!exists) {
      return res.status(404).json({ message: "Case not found." });
    }

    const hearings = await Hearing.find({ caseId })
      .sort({ hearingDate: -1 })
      .lean();

    res.json({ hearings });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not fetch hearings." });
  }
}

async function createHearing(req, res) {
  try {
    const { caseId, hearingDate, notes } = req.body;

    if (!caseId || !hearingDate) {
      return res.status(400).json({ message: "caseId and hearingDate are required." });
    }

    if (!mongoose.isValidObjectId(caseId)) {
      return res.status(400).json({ message: "Invalid caseId." });
    }

    const legalCase = await Case.findById(caseId);
    if (!legalCase) {
      return res.status(404).json({ message: "Case not found." });
    }

    const hearing = await Hearing.create({
      caseId,
      hearingDate,
      notes,
    });

    const dateLabel = new Date(hearingDate).toISOString();
    await addTimelineEntry(
      caseId,
      `Hearing added for case "${legalCase.title}" (${dateLabel})`
    );

    res.status(201).json({
      message: "Hearing created.",
      hearing,
    });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message || "Could not create hearing." });
  }
}

module.exports = { listHearings, createHearing };
