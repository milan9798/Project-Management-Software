

// const express = require("express");
// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// const {
//   getDrawings,
//   uploadDrawing,
//   viewDrawing,
//   getBOMItems,
//   createBOMItem,
//   getRevisions,
//   uploadRevision,
//   viewRevision,
//    deleteRevision,
// } = require("../controllers/designBOMController");

// const router = express.Router();

// const uploadDir = path.join(__dirname, "../uploads/design-bom");

// Ensure the upload directory exists

// fs.mkdirSync(uploadDir, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDir);
//   },
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname).toLowerCase();
//     const safeName = `${Date.now()}-${Math.round(
//       Math.random() * 1e9
//     )}${ext}`;

//     cb(null, safeName);
//   },
// });

// const allowedTypes = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

// const upload = multer({
//   storage,
//   limits: { fileSize: 15 * 1024 * 1024 },
//   fileFilter: (req, file, cb) => {
//     const ext = path.extname(file.originalname).toLowerCase();

//     if (!allowedTypes.has(ext)) {
//       return cb(
//         new Error("Only PDF, JPG, JPEG and PNG files are allowed.")
//       );
//     }

//     cb(null, true);
//   },
// });


// Drawings

// router.get("/", getDrawings);
// router.post("/upload", upload.single("file"), uploadDrawing);

// BOM materials

// router.get("/bom", getBOMItems);
// router.post("/bom", createBOMItem);

// Drawing revisions — keep these routes before the general file route

// router.get("/:id/revisions", getRevisions);
// router.post("/:id/revisions", upload.single("file"), uploadRevision);
// router.get("/:id/revisions/:revisionId/file", viewRevision);
// router.delete("/:id/revisions/:revisionId", deleteRevision);

// Open original drawing

// router.get("/:id/file", viewDrawing);

// module.exports = router;


















const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  getDrawings,
  uploadDrawing,
  viewDrawing,
  getBOMItems,
  createBOMItem,
  getRevisions,
  uploadRevision,
  viewRevision,
  deleteRevision,
} = require("../controllers/designBOMController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/permissionMiddleware");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads/design-bom");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${ext}`;

    cb(null, safeName);
  },
});

const allowedTypes = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedTypes.has(ext)) {
      return cb(
        new Error("Only PDF, JPG, JPEG and PNG files are allowed.")
      );
    }

    cb(null, true);
  },
});

// All routes require authentication

router.use(authMiddleware);

// Drawings

router.get(
  "/",
  authorizePermission("design_bom", "view_drawings"),
  getDrawings
);

router.post(
  "/upload",
  authorizePermission("design_bom", "upload_drawing"),
  upload.single("file"),
  uploadDrawing
);

// BOM materials

router.get(
  "/bom",
  authorizePermission("design_bom", "view_bom"),
  getBOMItems
);

router.post(
  "/bom",
  authorizePermission("design_bom", "create_bom"),
  createBOMItem
);

// Drawing revisions

router.get(
  "/:id/revisions",
  authorizePermission("design_bom", "view_revisions"),
  getRevisions
);

router.post(
  "/:id/revisions",
  authorizePermission("design_bom", "upload_revision"),
  upload.single("file"),
  uploadRevision
);

router.get(
  "/:id/revisions/:revisionId/file",
  authorizePermission("design_bom", "view_revisions"),
  viewRevision
);

router.delete(
  "/:id/revisions/:revisionId",
  authorizePermission("design_bom", "delete_revision"),
  deleteRevision
);

// Open original drawing

router.get(
  "/:id/file",
  authorizePermission("design_bom", "view_drawings"),
  viewDrawing
);

module.exports = router;
