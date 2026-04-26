const { Timeline } = require("../models");

/**
 * Creates a timeline entry for a case (used when a case or hearing is created).
 */
async function addTimelineEntry(caseId, activity) {
  return Timeline.create({ caseId, activity });
}

module.exports = { addTimelineEntry };
