const express = require("express");
const path = require("path");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();
const PORT = process.env.PORT || 3000;
const PYTHON_API_URL = process.env.PYTHON_API_URL || "http://127.0.0.1:8000";

// Proxy /api requests to the Python FastAPI + SQLite backend
app.use(
  "/api",
  createProxyMiddleware({
    target: PYTHON_API_URL,
    changeOrigin: true,
    pathRewrite: (pathReq) => `/api${pathReq}`,
  })
);

// Serve built React frontend in production
const distPath = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(distPath));

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`ONIT Node.js Gateway running at http://localhost:${PORT}`);
  console.log(`Proxying /api/* -> ${PYTHON_API_URL}`);
});
