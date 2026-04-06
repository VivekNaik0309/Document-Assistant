const axios = require("axios");

const mlClient = axios.create({
  baseURL: process.env.ML_SERVICE_URL || "http://localhost:8000",
  timeout: 120000
});

async function ingestDocument(payload) {
  const response = await mlClient.post("/ingest", payload);
  return response.data;
}

async function queryDocument(payload) {
  const response = await mlClient.post("/query", payload);
  return response.data;
}

async function summarizeDocument(documentId) {
  const response = await mlClient.get("/summary", {
    params: { document_id: documentId }
  });
  return response.data;
}

async function semanticSearch(payload) {
  const response = await mlClient.post("/search", payload);
  return response.data;
}

module.exports = {
  ingestDocument,
  queryDocument,
  summarizeDocument,
  semanticSearch
};
