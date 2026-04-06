const fs = require("fs");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
const express = require("express");
const pinoHttp = require("pino-http");
const logger = require("./utils/logger");
const documentRoutes = require("./routes/documentRoutes");

dotenv.config({
  path: path.join(__dirname, ".env"),
  override: true
});

const app = express();
const port = Number(process.env.PORT || 4000);
const uploadDir = path.resolve("uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(pinoHttp({ logger }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/", documentRoutes);

app.use((error, _req, res, _next) => {
  logger.error({ err: error }, "Request failed");
  res.status(error.statusCode || 500).json({
    error: error.message || "Internal server error"
  });
});

app.listen(port, () => {
  logger.info(`Backend listening on port ${port}`);
});
