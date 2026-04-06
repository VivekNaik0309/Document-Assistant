const express = require("express");
const multer = require("multer");
const {
  uploadDocument,
  queryDocumentController,
  getSummary,
  semanticSearchController
} = require("../controllers/documentController");

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${suffix}-${file.originalname}`);
  }
});

const upload = multer({ storage });

router.post("/upload", upload.single("file"), uploadDocument);
router.post("/query", queryDocumentController);
router.get("/summary", getSummary);
router.post("/search", semanticSearchController);

module.exports = router;
