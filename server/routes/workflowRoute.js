
const express = require("express");

const router = express.Router();

const {
  getWorkflowSummary,
} = require("../controllers/workflowController");

// GET workflow summary
router.get("/summary", getWorkflowSummary);

module.exports = router;
