const mongoose = require("mongoose");
const { Case, Client } = require("../models");
const { addTimelineEntry } = require("../helpers/timeline");

async function getCaseById(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid case id." });
    }

    const legalCase = await Case.findById(id).populate(
      "clientId",
      "name contactInfo address"
    );

    if (!legalCase) {
      return res.status(404).json({ message: "Case not found." });
    }

    res.json({ case: legalCase });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not fetch case." });
  }
}

async function getAllCases(req, res) {
  try {
    const cases = await Case.find()
      .populate("clientId", "name contactInfo address")
      .sort({ createdAt: -1 });

    res.json({ cases });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not fetch cases." });
  }
}

async function createCase(req, res) {
  try {
    const { clientId, title, description, status } = req.body;

    if (!clientId || !title) {
      return res.status(400).json({ message: "clientId and title are required." });
    }

    if (!mongoose.isValidObjectId(clientId)) {
      return res.status(400).json({ message: "Invalid clientId." });
    }

    const clientExists = await Client.exists({ _id: clientId });
    if (!clientExists) {
      return res.status(404).json({ message: "Client not found." });
    }

    const newCase = await Case.create({
      clientId,
      title,
      description,
      status,
    });

    await addTimelineEntry(
      newCase._id,
      `Case created: "${newCase.title}"`
    );

    const populated = await Case.findById(newCase._id).populate(
      "clientId",
      "name contactInfo address"
    );

    res.status(201).json({
      message: "Case created.",
      case: populated,
    });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message || "Could not create case." });
  }
}

async function deleteCase(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid case id." });
    }

    const deletedCase = await Case.findByIdAndDelete(id);
    if (!deletedCase) {
      return res.status(404).json({ message: "Case not found." });
    }

    res.json({ message: "Case deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not delete case." });
  }
}

module.exports = { getCaseById, getAllCases, createCase, deleteCase };
