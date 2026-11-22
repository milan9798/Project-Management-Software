// const express = require("express");
// const router = express.Router();

// const {
//   getUsers,
//   createUser,
//   updateUser,
// } = require("../controllers/userController");

// const authMiddleware = require("../middleware/authMiddleware");
// const authorizeRoles = require("../middleware/roleMiddleware");

// All routes require authentication.
// router.use(authMiddleware);

// Both Master Admin and Admin can view users.

// router.get("/", authorizeRoles("master_admin", "admin"), getUsers);

// Only Master Admin can create admin accounts.

// router.post("/", authorizeRoles("master_admin"), createUser);

// Only Master Admin can update user accounts.

// router.put("/:id", authorizeRoles("master_admin"), updateUser);

// module.exports = router;



















// const express = require("express");
// const router = express.Router();

// const {
//   getUsers,
//   createUser,
//   updateUser,
// } = require("../controllers/userController");

// const authMiddleware = require("../middleware/authMiddleware");
// const authorizeRoles = require("../middleware/roleMiddleware");

// Har user ke liye login required hai.

// router.use(authMiddleware);

// User Management sirf Master Admin access kar sakta hai.

// router.get(
//   "/",
//   authorizeRoles("master_admin"),
//   getUsers
// );

// Naya Admin account sirf Master Admin create kar sakta hai.

// router.post(
//   "/",
//   authorizeRoles("master_admin"),
//   createUser
// );

// User update sirf Master Admin kar sakta hai.

// router.put(
//   "/:id",
//   authorizeRoles("master_admin"),
//   updateUser
// );

// module.exports = router;














const express = require("express");
const router = express.Router();

const {
  getUsers,
  createUser,
  updateUser,
  updateUserPermissions,
   deleteUser,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Login required for every route

router.use(authMiddleware);

// User Management: Master Admin only

router.get(
  "/",
  authorizeRoles("master_admin"),
  getUsers
);

// Create Admin account: Master Admin only

router.post(
  "/",
  authorizeRoles("master_admin"),
  createUser
);

// Update user: Master Admin only

router.put(
  "/:id",
  authorizeRoles("master_admin"),
  updateUser
);

// Update Admin permissions: Master Admin only

router.put(
  "/:id/permissions",
  authorizeRoles("master_admin"),
  updateUserPermissions

);

// Delete Admin account: Master Admin only

router.delete(
  "/:id",
  authorizeRoles("master_admin"),
  deleteUser
);  

module.exports = router;
 