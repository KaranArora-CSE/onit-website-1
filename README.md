# OniT Services — Prototype Website

**Tagline:** *Ab har kaam bahut asaan.*  
**Stack:** React (Vite) + Node.js (Express Gateway) + Python (FastAPI) + SQLite (`backend/onit.db`)

## Quick Start

### 1. Start the Python FastAPI + SQLite Backend (Port 8000)
```powershell
python -m uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8000
```

### 2. Start the Node.js Express Gateway (Port 3000)
(Serves the built React frontend and proxies `/api/*` to Python)
```powershell
npm run build
npm run start:node
```
Then open **http://localhost:3000** in your browser.

*(Optional for frontend hot-reload dev mode: run `npm --prefix frontend run dev` on port 5173).*

## Demo Accounts (1-Click Pre-filled in Login Modal)
- **Customer:** `customer@onit.in`
- **Corporate Client (B2B):** `client@onit.in`
- **OEM / Manufacturer:** `oem@onit.in`
- **Service Provider (Technician):** `provider@onit.in`
- **Super Admin:** `admin@onit.in`
- **Demo Mobile OTP:** `1234`
- **Demo PIN Codes:** `201014` (Indirapuram), `201301` (Noida), `110001` (Delhi)
