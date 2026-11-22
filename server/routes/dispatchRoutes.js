
// const express = require("express");
// const router = express.Router();

// const {
//   getDispatches,
//   createDispatch,
//   updateDispatchStatus,
//   deleteDispatch,
// } = require("../controllers/dispatchController");

// Saare dispatch records dekhna

// router.get("/", getDispatches);

// Naya dispatch banana

// router.post("/", createDispatch);

// Dispatch ka status update karna 

// router.patch("/:id/status", updateDispatchStatus);

// Dispatch record delete karna

// router.delete("/:id", deleteDispatch);
// module.exports = router;








const express = require("express");
const router = express.Router();

const {
  getDispatches,
  createDispatch,
  updateDispatchStatus,
  deleteDispatch,
} = require("../controllers/dispatchController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

// All dispatch routes require authentication
router.use(authMiddleware);

// View dispatch records

router.get(
  "/",
  authorizePermission("dispatch", "view"),
  getDispatches
);

// Create dispatch

router.post(
  "/",
  authorizePermission("dispatch", "create"),
  createDispatch
);

// Update dispatch status

router.patch(
  "/:id/status",
  authorizePermission("dispatch", "update_status"),
  updateDispatchStatus
);

// Delete dispatch

router.delete(
  "/:id",
  authorizePermission("dispatch", "delete"),
  deleteDispatch
);

module.exports = router;
