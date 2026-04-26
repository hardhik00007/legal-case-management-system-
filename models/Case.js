const mongoose = require("mongoose");

const CASE_STATUSES = ["Filed", "In Progress", "Hearing", "Closed"];

const caseSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: CASE_STATUSES,
      default: "Filed",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Case", caseSchema);
module.exports.CASE_STATUSES = CASE_STATUSES;
