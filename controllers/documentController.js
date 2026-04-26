const mongoose = require("mongoose");
const { Document, Case } = require("../models");

async function uploadDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded. Use field name \"file\"." });
    }

    const { caseId } = req.body;

    if (!caseId) {
      return res.status(400).json({ message: "caseId is required." });
    }

    if (!mongoose.isValidObjectId(caseId)) {
      return res.status(400).json({ message: "Invalid caseId." });
    }

    const legalCase = await Case.findById(caseId);
    if (!legalCase) {
      return res.status(404).json({ message: "Case not found." });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const doc = await Document.create({
      caseId,
      fileUrl,
      uploadedAt: new Date(),
    });

    res.status(201).json({
      message: "Document uploaded.",
      document: doc,
    });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message || "Could not save document." });
  }
}

module.exports = { uploadDocument };
