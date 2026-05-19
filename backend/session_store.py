"""
In-memory session store for uploaded DataFrames.
In production, replace with Redis or a persistent cache.
"""
import pandas as pd
from typing import Dict, Optional

_dataframes: Dict[str, pd.DataFrame] = {}
_filenames: Dict[str, str] = {}
_filesizes: Dict[str, float] = {}


def save_dataframe(session_id: str, df: pd.DataFrame, filename: str, size_kb: float = 0.0):
    """Store a DataFrame in the session store."""
    _dataframes[session_id] = df
    _filenames[session_id] = filename
    _filesizes[session_id] = size_kb


def get_dataframe(session_id: str) -> Optional[pd.DataFrame]:
    """Retrieve a DataFrame by session ID."""
    return _dataframes.get(session_id)


def get_filename(session_id: str) -> Optional[str]:
    """Retrieve the filename for a session."""
    return _filenames.get(session_id)


def get_filesize(session_id: str) -> float:
    """Retrieve the file size (KB) for a session."""
    return _filesizes.get(session_id, 0.0)


def delete_session(session_id: str):
    """Remove a session from the store."""
    _dataframes.pop(session_id, None)
    _filenames.pop(session_id, None)
    _filesizes.pop(session_id, None)


def list_sessions() -> list:
    """List all active session IDs."""
    return list(_dataframes.keys())
