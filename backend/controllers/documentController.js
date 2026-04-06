const fs = require("fs");
const path = require("path");
const {
  ingestDocument,
  queryDocument,
  summarizeDocument,
  semanticSearch
} = require("../services/mlServiceClient");

const allowedMimeTypes = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain"
]);

function validateUploadedFile(file, maxFileSizeMb) {
  if (!file) {
    const error = new Error("File is required");
    error.statusCode = 400;
    throw error;
  }

  if (!allowedMimeTypes.has(file.mimetype)) {
    const error = new Error("Invalid file type. Supported formats: PDF, DOCX, TXT");
    error.statusCode = 400;
    throw error;
  }

  const maxBytes = maxFileSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    const error = new Error(`File too large. Max size is ${maxFileSizeMb}MB`);
    error.statusCode = 400;
    throw error;
  }
}

async function uploadDocument(req, res, next) {
  try {
    const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 15);
    validateUploadedFile(req.file, maxFileSizeMb);

    const filePath = path.resolve(req.file.path);
    const buffer = fs.readFileSync(filePath);

    const result = await ingestDocument({
      file_name: req.file.originalname,
      mime_type: req.file.mimetype,
      file_bytes_base64: buffer.toString("base64")
    });

    res.status(201).json({
      id: result.document_id,
      name: req.file.originalname,
      size: req.file.size,
      uploadedAt: new Date().toISOString(),
      summary: result.summary || ""
    });
  } catch (error) {
    next(error);
  }
}

async function queryDocumentController(req, res, next) {
  try {
    const { question, documentIds } = req.body;

    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Question is required" });
    }

    const result = await queryDocument({
      question,
      document_ids: Array.isArray(documentIds) ? documentIds : []
    });

    res.json({
      answer: result.answer,
      summary: result.summary || "",
      keyPoints: result.key_points || [],
      confidence: result.confidence || 0,
      sources: result.sources || [],
      sourceDetails: result.source_details || []
    });
  } catch (error) {
    next(error);
  }
}

async function getSummary(req, res, next) {
  try {
    const { documentId } = req.query;
    if (!documentId) {
      return res.status(400).json({ error: "documentId is required" });
    }

    const result = await summarizeDocument(documentId);
    res.json({ summary: result.summary || "" });
  } catch (error) {
    next(error);
  }
}

async function semanticSearchController(req, res, next) {
  try {
    const { query, documentIds } = req.body;

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Query is required" });
    }

    const result = await semanticSearch({
      query,
      document_ids: Array.isArray(documentIds) ? documentIds : []
    });

    res.json({ hits: result.hits || [] });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadDocument,
  queryDocumentController,
  getSummary,
  semanticSearchController
};
