"""
Core analytics engine: dataset profiling, KPIs, chart data, and AI insights.
"""
import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional


# ─── Dataset Info ────────────────────────────────────────────────────────────

def get_dataset_info(df: pd.DataFrame) -> Dict[str, Any]:
    """Return a full structural profile of the dataset."""
    missing = df.isnull().sum().to_dict()

    col_types: Dict[str, str] = {}
    for col in df.columns:
        if pd.api.types.is_numeric_dtype(df[col]):
            col_types[col] = "numeric"
        elif pd.api.types.is_datetime64_any_dtype(df[col]):
            col_types[col] = "datetime"
        elif df[col].dtype == bool:
            col_types[col] = "boolean"
        else:
            col_types[col] = "categorical"

    # Clean sample data (replace NaN with None for JSON serialization)
    sample_raw = df.head(5).where(pd.notnull(df.head(5)), None)
    sample = []
    for _, row in sample_raw.iterrows():
        clean_row = {}
        for k, v in row.items():
            if isinstance(v, (np.integer,)):
                clean_row[k] = int(v)
            elif isinstance(v, (np.floating,)):
                clean_row[k] = None if np.isnan(v) else float(v)
            else:
                clean_row[k] = v
        sample.append(clean_row)

    return {
        "rows": len(df),
        "columns": len(df.columns),
        "column_names": list(df.columns),
        "column_types": col_types,
        "missing_values": {k: int(v) for k, v in missing.items()},
        "duplicate_rows": int(df.duplicated().sum()),
        "memory_usage_kb": round(df.memory_usage(deep=True).sum() / 1024, 2),
        "sample_data": sample,
    }


# ─── KPI Calculations ────────────────────────────────────────────────────────

def calculate_kpis(df: pd.DataFrame) -> Dict[str, Any]:
    """Calculate dataset-wide KPIs and per-column statistics."""
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

    total_cells = df.shape[0] * df.shape[1]
    missing_total = int(df.isnull().sum().sum())

    kpis: Dict[str, Any] = {
        "total_rows": len(df),
        "total_columns": len(df.columns),
        "numeric_columns": len(numeric_cols),
        "categorical_columns": len(categorical_cols),
        "missing_values_total": missing_total,
        "duplicate_rows": int(df.duplicated().sum()),
        "completeness_pct": round((1 - missing_total / total_cells) * 100, 2) if total_cells > 0 else 100.0,
        "column_stats": {},
    }

    for col in numeric_cols:
        series = df[col].dropna()
        if len(series) == 0:
            continue
        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        kpis["column_stats"][col] = {
            "mean": _safe_round(series.mean()),
            "median": _safe_round(series.median()),
            "std": _safe_round(series.std()),
            "min": _safe_round(series.min()),
            "max": _safe_round(series.max()),
            "sum": _safe_round(series.sum()),
            "q1": _safe_round(q1),
            "q3": _safe_round(q3),
            "iqr": _safe_round(q3 - q1),
            "skewness": _safe_round(series.skew()),
            "kurtosis": _safe_round(series.kurtosis()),
            "non_null_count": int(series.count()),
        }

    return kpis


# ─── Chart Data ──────────────────────────────────────────────────────────────

def generate_chart_data(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Generate chart-ready data for all detected column types."""
    charts: List[Dict[str, Any]] = []
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

    # ── Histograms for numeric columns (up to 5) ──────────────────────────
    for col in numeric_cols[:5]:
        series = df[col].dropna()
        if len(series) < 2:
            continue
        n_bins = min(25, max(5, int(np.sqrt(len(series)))))
        counts, edges = np.histogram(series, bins=n_bins)
        hist_data = [
            {
                "range": f"{round(float(edges[i]), 2)}–{round(float(edges[i+1]), 2)}",
                "count": int(counts[i]),
                "midpoint": round(float((edges[i] + edges[i + 1]) / 2), 3),
            }
            for i in range(len(counts))
        ]
        charts.append(
            {
                "id": f"hist_{col}",
                "type": "histogram",
                "column": col,
                "title": f"Distribution of {col}",
                "data": hist_data,
                "x_key": "range",
                "y_key": "count",
            }
        )

    # ── Line / trend charts for numeric columns (up to 4) ─────────────────
    for col in numeric_cols[:4]:
        series = df[col].dropna().reset_index(drop=True)
        if len(series) < 3:
            continue
        # Downsample to max 100 points
        step = max(1, len(series) // 100)
        line_data = [
            {"index": int(i), "value": _safe_round(float(series.iloc[i]))}
            for i in range(0, len(series), step)
        ]
        charts.append(
            {
                "id": f"line_{col}",
                "type": "line",
                "column": col,
                "title": f"Trend of {col}",
                "data": line_data,
                "x_key": "index",
                "y_key": "value",
            }
        )

    # ── Bar charts for categorical columns (up to 4) ──────────────────────
    for col in categorical_cols[:4]:
        vc = df[col].value_counts().head(15)
        if len(vc) == 0:
            continue
        bar_data = [
            {"category": _truncate(str(k), 20), "count": int(v), "full_name": str(k)}
            for k, v in vc.items()
        ]
        charts.append(
            {
                "id": f"bar_{col}",
                "type": "bar",
                "column": col,
                "title": f"Top Categories in {col}",
                "data": bar_data,
                "x_key": "category",
                "y_key": "count",
            }
        )

    # ── Correlation matrix ────────────────────────────────────────────────
    if len(numeric_cols) >= 2:
        cols_for_corr = numeric_cols[:8]
        corr = df[cols_for_corr].corr().round(3)
        corr_data = []
        for col1 in corr.columns:
            for col2 in corr.columns:
                val = corr.loc[col1, col2]
                corr_data.append(
                    {
                        "x": col1,
                        "y": col2,
                        "value": 0 if (isinstance(val, float) and np.isnan(val)) else round(float(val), 3),
                    }
                )
        charts.append(
            {
                "id": "correlation_matrix",
                "type": "correlation",
                "title": "Correlation Matrix",
                "columns": list(corr.columns),
                "data": corr_data,
            }
        )

    # ── Pie chart for first categorical column ────────────────────────────
    if categorical_cols:
        col = categorical_cols[0]
        vc = df[col].value_counts().head(8)
        pie_data = [
            {"name": _truncate(str(k), 18), "value": int(v)} for k, v in vc.items()
        ]
        charts.append(
            {
                "id": f"pie_{col}",
                "type": "pie",
                "column": col,
                "title": f"Composition of {col}",
                "data": pie_data,
            }
        )

    return charts


# ─── AI Insights ─────────────────────────────────────────────────────────────

def generate_insights(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Generate rule-based natural language insights about the dataset."""
    insights: List[Dict[str, Any]] = []
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

    # ── Dataset completeness ──────────────────────────────────────────────
    total_cells = df.shape[0] * df.shape[1]
    missing_total = int(df.isnull().sum().sum())
    missing_pct = (missing_total / total_cells) * 100 if total_cells > 0 else 0

    if missing_pct > 15:
        insights.append(
            {
                "type": "danger",
                "title": "Significant Missing Data",
                "text": (
                    f"The dataset has {round(missing_pct, 1)}% missing values "
                    f"({missing_total:,} cells). Consider imputation or removal strategies "
                    "before running models."
                ),
                "icon": "⚠️",
            }
        )
    elif missing_pct > 0:
        insights.append(
            {
                "type": "warning",
                "title": "Minor Missing Values",
                "text": (
                    f"{round(missing_pct, 1)}% of data is missing "
                    f"({missing_total:,} cells). Mostly complete dataset."
                ),
                "icon": "🔸",
            }
        )
    else:
        insights.append(
            {
                "type": "success",
                "title": "Complete Dataset",
                "text": "No missing values detected. The dataset is 100% complete and ready for analysis.",
                "icon": "✅",
            }
        )

    # ── Duplicate rows ────────────────────────────────────────────────────
    dupes = int(df.duplicated().sum())
    if dupes > 0:
        dupe_pct = round((dupes / len(df)) * 100, 1)
        insights.append(
            {
                "type": "warning",
                "title": "Duplicate Rows Detected",
                "text": (
                    f"{dupes:,} duplicate rows found ({dupe_pct}% of dataset). "
                    "De-duplication is recommended before analysis."
                ),
                "icon": "📋",
            }
        )

    # ── Numeric trends & anomalies ────────────────────────────────────────
    for col in numeric_cols[:4]:
        series = df[col].dropna().reset_index(drop=True)
        if len(series) < 6:
            continue

        mean = float(series.mean())
        std = float(series.std())
        col_min = float(series.min())
        col_max = float(series.max())

        # Trend analysis (first vs second half)
        half = len(series) // 2
        first_mean = float(series[:half].mean())
        second_mean = float(series[half:].mean())

        if first_mean != 0:
            change_pct = ((second_mean - first_mean) / abs(first_mean)) * 100
            if change_pct > 15:
                insights.append(
                    {
                        "type": "positive",
                        "title": f"Upward Trend: {col}",
                        "text": (
                            f"{col} increased by {round(change_pct, 1)}% in the second "
                            f"half of the dataset (avg: {round(first_mean, 2)} → {round(second_mean, 2)})."
                        ),
                        "icon": "📈",
                    }
                )
            elif change_pct < -15:
                insights.append(
                    {
                        "type": "negative",
                        "title": f"Downward Trend: {col}",
                        "text": (
                            f"{col} declined by {round(abs(change_pct), 1)}% in the second "
                            f"half of the dataset (avg: {round(first_mean, 2)} → {round(second_mean, 2)})."
                        ),
                        "icon": "📉",
                    }
                )

        # Outlier detection using IQR method
        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        if iqr > 0:
            lower = q1 - 1.5 * iqr
            upper = q3 + 1.5 * iqr
            outliers = series[(series < lower) | (series > upper)]
            if len(outliers) > 0:
                outlier_pct = round((len(outliers) / len(series)) * 100, 1)
                insights.append(
                    {
                        "type": "warning",
                        "title": f"Outliers in {col}",
                        "text": (
                            f"Detected {len(outliers)} outlier(s) ({outlier_pct}%) in {col} "
                            f"using IQR method. Range: [{round(lower, 2)}, {round(upper, 2)}]."
                        ),
                        "icon": "🔍",
                    }
                )

        # High variability
        if mean != 0:
            cv = (std / abs(mean)) * 100
            if cv > 75:
                insights.append(
                    {
                        "type": "info",
                        "title": f"High Variability: {col}",
                        "text": (
                            f"{col} has a coefficient of variation of {round(cv, 1)}%, "
                            f"indicating highly dispersed values (min: {round(col_min, 2)}, "
                            f"max: {round(col_max, 2)})."
                        ),
                        "icon": "📊",
                    }
                )

        # Skewness
        skew = float(series.skew())
        if abs(skew) > 1.5:
            direction = "right (positive)" if skew > 0 else "left (negative)"
            insights.append(
                {
                    "type": "info",
                    "title": f"Skewed Distribution: {col}",
                    "text": (
                        f"{col} is significantly skewed {direction} (skewness: {round(skew, 2)}). "
                        "Consider log transformation for modeling."
                    ),
                    "icon": "〰️",
                }
            )

    # ── Categorical insights ──────────────────────────────────────────────
    for col in categorical_cols[:3]:
        vc = df[col].value_counts()
        if len(vc) == 0:
            continue

        top_val = str(vc.index[0])
        top_pct = round((vc.iloc[0] / len(df)) * 100, 1)

        insights.append(
            {
                "type": "info",
                "title": f"Top Category: {col}",
                "text": (
                    f"'{top_val}' dominates '{col}' with {top_pct}% of all records "
                    f"({vc.iloc[0]:,} out of {len(df):,} rows)."
                ),
                "icon": "🏆",
            }
        )

        # High cardinality warning
        if len(vc) > 50:
            insights.append(
                {
                    "type": "warning",
                    "title": f"High Cardinality: {col}",
                    "text": (
                        f"'{col}' has {len(vc)} unique values. High cardinality may affect "
                        "encoding strategies for machine learning."
                    ),
                    "icon": "🎯",
                }
            )

    # ── Correlation insights ──────────────────────────────────────────────
    if len(numeric_cols) >= 2:
        corr_matrix = df[numeric_cols[:8]].corr()
        reported = set()
        for i in range(len(numeric_cols[:8])):
            for j in range(i + 1, len(numeric_cols[:8])):
                c1, c2 = numeric_cols[i], numeric_cols[j]
                pair_key = tuple(sorted([c1, c2]))
                if pair_key in reported:
                    continue
                val = corr_matrix.loc[c1, c2]
                if isinstance(val, float) and not np.isnan(val) and abs(val) >= 0.75:
                    reported.add(pair_key)
                    direction = "positive" if val > 0 else "negative"
                    strength = "very strong" if abs(val) > 0.9 else "strong"
                    insights.append(
                        {
                            "type": "positive" if val > 0 else "info",
                            "title": f"Correlation: {c1} & {c2}",
                            "text": (
                                f"{c1} and {c2} have a {strength} {direction} correlation "
                                f"(r = {round(val, 3)}). They likely move together."
                            ),
                            "icon": "🔗",
                        }
                    )

    # ── Dataset size assessment ───────────────────────────────────────────
    if len(df) >= 100_000:
        insights.append(
            {
                "type": "info",
                "title": "Large Dataset",
                "text": (
                    f"This is a large dataset with {len(df):,} rows. "
                    "Statistical results are highly reliable at this scale."
                ),
                "icon": "💾",
            }
        )
    elif len(df) < 50:
        insights.append(
            {
                "type": "warning",
                "title": "Very Small Sample",
                "text": (
                    f"Only {len(df)} rows available. Statistical conclusions are "
                    "unreliable with such a small sample size (n < 50)."
                ),
                "icon": "📏",
            }
        )

    return insights[:12]


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _safe_round(value: Any, decimals: int = 4) -> Any:
    try:
        f = float(value)
        return None if np.isnan(f) or np.isinf(f) else round(f, decimals)
    except Exception:
        return None


def _truncate(s: str, n: int) -> str:
    return s if len(s) <= n else s[: n - 1] + "…"
