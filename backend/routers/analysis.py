from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from session_store import get_dataframe, get_filename, get_filesize
from utils.analyzer import (
    calculate_kpis,
    generate_chart_data,
    generate_insights,
    get_dataset_info,
)
from utils.report_generator import generate_pdf_report
from database import get_upload_history

router = APIRouter()


def _get_df(session_id: str):
    """Retrieve DataFrame or raise 404."""
    df = get_dataframe(session_id)
    if df is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found or expired. Please re-upload your file.",
        )
    return df


# ── Dataset Info ──────────────────────────────────────────────────────────────

@router.get("/dataset-info/{session_id}", summary="Get structural profile of uploaded dataset")
def dataset_info(session_id: str):
    df = _get_df(session_id)
    return get_dataset_info(df)


# ── KPIs ──────────────────────────────────────────────────────────────────────

@router.get("/kpis/{session_id}", summary="Calculate KPIs for the dataset")
def kpis(session_id: str):
    df = _get_df(session_id)
    return calculate_kpis(df)


# ── Charts ────────────────────────────────────────────────────────────────────

@router.get("/charts/{session_id}", summary="Get chart-ready data for all columns")
def charts(session_id: str):
    df = _get_df(session_id)
    return {"charts": generate_chart_data(df)}


# ── Insights ──────────────────────────────────────────────────────────────────

@router.get("/insights/{session_id}", summary="Get AI-generated dataset insights")
def insights(session_id: str):
    df = _get_df(session_id)
    return {"insights": generate_insights(df)}


# ── PDF Report ────────────────────────────────────────────────────────────────

@router.get("/report/{session_id}", summary="Download full analytics report as PDF")
def download_report(session_id: str):
    df = _get_df(session_id)
    filename = get_filename(session_id) or "dataset.csv"

    dataset_info_data = get_dataset_info(df)
    kpis_data = calculate_kpis(df)
    insights_data = generate_insights(df)

    pdf_bytes = generate_pdf_report(filename, dataset_info_data, kpis_data, insights_data)

    safe_name = filename.replace(".csv", "").replace(" ", "_")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="analytics_report_{safe_name}.pdf"',
            "Content-Length": str(len(pdf_bytes)),
        },
    )


# ── Upload History ────────────────────────────────────────────────────────────

@router.get("/history", summary="Get recent upload history")
def upload_history():
    rows = get_upload_history(20)
    return {
        "history": [
            {
                "id": r[0],
                "session_id": r[1],
                "filename": r[2],
                "rows": r[3],
                "columns": r[4],
                "size_kb": r[5],
                "uploaded_at": r[6],
            }
            for r in rows
        ]
    }
