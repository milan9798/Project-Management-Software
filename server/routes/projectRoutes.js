
// const express = require("express");
// const router = express.Router();

// const {
//   getProjects,
//   createProject,
//   updateProject,
//   deleteProject,
// } = require("../controllers/projectController");

// Project list

// router.get("/", getProjects);

// New project save

// router.post("/", createProject);

// Existing project update

// router.put("/:id", updateProject);

// Project delete

// router.delete("/:id", deleteProject);

// module.exports = router;












const express = require("express");
const router = express.Router();

const {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

// All project routes require login

router.use(authMiddleware);

// View projects

router.get(
  "/",
  authorizePermission("projects", "view"),
  getProjects
);

// Create project

router.post(
  "/",
  authorizePermission("projects", "create"),
  createProject
);

// Update project

router.put(
  "/:id",
  authorizePermission("projects", "edit"),
  updateProject
);

// Delete project

router.delete(
  "/:id",
  authorizePermission("projects", "delete"),
  deleteProject
);
module.exports = router;










