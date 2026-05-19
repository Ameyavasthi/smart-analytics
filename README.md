# 📊 DataLens — Smart Data Analytics Dashboard

A production-ready full-stack analytics platform. Upload any CSV dataset and instantly receive KPIs, auto-generated charts, and AI-powered insights — all presented in a sleek dark-themed dashboard.

---

## ✨ Features

| Feature | Description |
|---|---|
| **CSV Upload** | Drag-and-drop or click-to-browse. Supports UTF-8, Latin-1, CP1252 encodings. Up to 50 MB. |
| **Dataset Overview** | Row/column counts, column types, missing value audit, duplicate detection, sample data preview. |
| **KPI Cards** | Total rows, completeness %, missing values, duplicate rows — all at a glance. |
| **Numeric Stats Table** | Mean, median, std dev, min, max, skewness per numeric column. |
| **Auto Charts** | Histograms, area/trend lines, horizontal bar charts, pie charts, and a correlation heatmap — auto-generated from column types. |
| **AI Insights** | Rule-based statistical analysis: trend detection, outlier flagging, skewness, correlations, cardinality warnings. |
| **PDF Report** | One-click download of a formatted PDF containing overview, column types, KPI stats, and all insights. |
| **Upload History** | SQLite-backed history of all previous uploads. |

---

## 🏗 Tech Stack

### Backend
- **FastAPI** — async REST API
- **Pandas / NumPy** — data analysis engine
- **ReportLab** — PDF report generation
- **SQLite** — upload history persistence
- **Uvicorn** — ASGI server

### Frontend
- **React 18** (Vite)
- **TailwindCSS** — utility-first styling with custom dark theme
- **Recharts** — responsive charts
- **React Dropzone** — drag-and-drop upload
- **Axios** — HTTP client
- **Lucide React** — icon set

---

## 📁 Project Structure

```
smart-analytics/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── database.py              # SQLite init + helpers
│   ├── session_store.py         # In-memory DataFrame store
│   ├── routers/
│   │   ├── upload.py            # POST /upload
│   │   └── analysis.py          # GET /dataset-info, /kpis, /charts, /insights, /report
│   ├── utils/
│   │   ├── analyzer.py          # Pandas analysis engine
│   │   └── report_generator.py  # ReportLab PDF builder
│   └── requirements.txt
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── api.js           # Axios API client
        └── components/
            ├── Navbar.jsx
            ├── Upload.jsx       # Drag-and-drop uploader
            ├── Dashboard.jsx    # Main orchestrator
            ├── DatasetOverview.jsx
            ├── KPI.jsx          # KPI cards + stats table
            ├── Charts.jsx       # All Recharts visualizations
            └── Insights.jsx     # AI insight cards
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Backend

```bash
cd smart-analytics/backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate       # Linux / macOS
# venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 2. Frontend

```bash
cd smart-analytics/frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Dashboard available at: http://localhost:5173

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/upload` | Upload a CSV file → returns `session_id` |
| `GET` | `/dataset-info/{session_id}` | Structural profile |
| `GET` | `/kpis/{session_id}` | KPI calculations |
| `GET` | `/charts/{session_id}` | Chart-ready data |
| `GET` | `/insights/{session_id}` | AI-generated insights |
| `GET` | `/report/{session_id}` | Download PDF report |
| `GET` | `/history` | Recent upload history |
| `GET` | `/docs` | Swagger UI |

---

## 📊 Example CSV Datasets

Test with any of these freely available datasets:
- [Titanic](https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv)
- [Iris](https://raw.githubusercontent.com/mwaskom/seaborn-data/master/iris.csv)
- [Superstore Sales](https://github.com/aaronpenne/data_visualization/blob/master/sales/superstore_sales.csv)

---

## 🛠 Configuration

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |
| Backend port | `8000` | `uvicorn main:app --port 8000` |
| Max upload size | 50 MB | Configurable in `routers/upload.py` |

---

## 📦 Production Build

```bash
# Frontend production build
cd frontend && npm run build

# Run backend in production mode
cd backend && uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

---

## 📝 License

MIT
