import io
import uuid

import pandas as pd
from database import save_upload
from fastapi import APIRouter, File, HTTPException, UploadFile
from session_store import save_dataframe

router = APIRouter()

ALLOWED_CONTENT_TYPES = {
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/plain",
    "application/octet-stream",
}

MAX_FILE_SIZE_MB = 50


@router.post("/upload", summary="Upload a CSV file for analysis")
async def upload_csv(file: UploadFile = File(...)):
    """
    Upload a CSV file. Returns a session_id used for all subsequent API calls.
    """
    # Validate filename
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files (.csv) are supported.")

    contents = await file.read()
    size_kb = len(contents) / 1024

    # File size guard
    if size_kb > MAX_FILE_SIZE_MB * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {MAX_FILE_SIZE_MB} MB.",
        )

    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    # Try parsing with multiple encodings
    df = None
    errors = []
    for enc in ("utf-8", "utf-8-sig", "latin-1", "cp1252", "iso-8859-1"):
        try:
            df = pd.read_csv(io.StringIO(contents.decode(enc)))
            break
        except Exception as e:
            errors.append(str(e))

    if df is None:
        raise HTTPException(
            status_code=422,
            detail=f"Failed to parse CSV. Tried encodings: utf-8, latin-1, cp1252. Last error: {errors[-1]}",
        )

    if df.empty:
        raise HTTPException(status_code=400, detail="CSV file contains no data rows.")

    session_id = str(uuid.uuid4())
    save_dataframe(session_id, df, file.filename, round(size_kb, 2))

    try:
        save_upload(session_id, file.filename, len(df), len(df.columns), round(size_kb, 2))
    except Exception:
        pass  # DB write failure is non-critical

    return {
        "session_id": session_id,
        "filename": file.filename,
        "rows": len(df),
        "columns": len(df.columns),
        "size_kb": round(size_kb, 2),
        "message": "File uploaded and parsed successfully.",
    }
