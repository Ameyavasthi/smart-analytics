"""
PDF report generator using ReportLab.
"""
import io
from datetime import datetime
from typing import Any, Dict, List

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

# ── Color Palette ─────────────────────────────────────────────────────────────
DARK_BLUE = colors.HexColor("#1e3a8a")
MED_BLUE = colors.HexColor("#2563eb")
LIGHT_BLUE = colors.HexColor("#dbeafe")
CYAN = colors.HexColor("#0891b2")
SUCCESS = colors.HexColor("#059669")
WARNING = colors.HexColor("#d97706")
DANGER = colors.HexColor("#dc2626")
INFO = colors.HexColor("#6366f1")
LIGHT_GRAY = colors.HexColor("#f8fafc")
MID_GRAY = colors.HexColor("#e2e8f0")
TEXT_DARK = colors.HexColor("#0f172a")
TEXT_MID = colors.HexColor("#475569")


def _build_styles():
    styles = getSampleStyleSheet()
    custom = {
        "title": ParagraphStyle(
            "ReportTitle",
            parent=styles["Title"],
            fontSize=26,
            textColor=DARK_BLUE,
            spaceAfter=4,
            fontName="Helvetica-Bold",
            alignment=TA_LEFT,
        ),
        "subtitle": ParagraphStyle(
            "ReportSubtitle",
            fontSize=11,
            textColor=TEXT_MID,
            spaceAfter=2,
            fontName="Helvetica",
        ),
        "section": ParagraphStyle(
            "SectionHeader",
            fontSize=13,
            textColor=DARK_BLUE,
            spaceBefore=18,
            spaceAfter=8,
            fontName="Helvetica-Bold",
            borderPad=4,
        ),
        "body": ParagraphStyle(
            "BodyText",
            fontSize=9,
            textColor=TEXT_DARK,
            spaceAfter=4,
            fontName="Helvetica",
            leading=14,
        ),
        "insight_title": ParagraphStyle(
            "InsightTitle",
            fontSize=10,
            textColor=TEXT_DARK,
            spaceAfter=2,
            fontName="Helvetica-Bold",
        ),
        "insight_body": ParagraphStyle(
            "InsightBody",
            fontSize=9,
            textColor=TEXT_MID,
            spaceAfter=6,
            fontName="Helvetica",
            leading=13,
            leftIndent=12,
        ),
        "footer": ParagraphStyle(
            "Footer",
            fontSize=8,
            textColor=TEXT_MID,
            fontName="Helvetica",
            alignment=TA_CENTER,
        ),
        "kv_label": ParagraphStyle(
            "KVLabel",
            fontSize=9,
            textColor=TEXT_MID,
            fontName="Helvetica",
        ),
        "kv_value": ParagraphStyle(
            "KVValue",
            fontSize=9,
            textColor=TEXT_DARK,
            fontName="Helvetica-Bold",
        ),
    }
    return custom


_TYPE_COLORS = {
    "success": SUCCESS,
    "positive": SUCCESS,
    "warning": WARNING,
    "danger": DANGER,
    "negative": DANGER,
    "info": INFO,
}


def generate_pdf_report(
    filename: str,
    dataset_info: Dict[str, Any],
    kpis: Dict[str, Any],
    insights: List[Dict[str, Any]],
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title="Smart Analytics Report",
        author="Smart Data Analytics Dashboard",
    )

    s = _build_styles()
    story = []

    # ── Cover Block ─────────────────────────────────────────────────────────
    story.append(Paragraph("📊 Smart Data Analytics Report", s["title"]))
    story.append(Paragraph(f"Dataset: <b>{filename}</b>", s["subtitle"]))
    story.append(
        Paragraph(
            f"Generated: {datetime.now().strftime('%B %d, %Y at %H:%M UTC')}",
            s["subtitle"],
        )
    )
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=2, color=DARK_BLUE, spaceAfter=12))

    # ── Dataset Overview ─────────────────────────────────────────────────────
    story.append(Paragraph("1. Dataset Overview", s["section"]))

    overview_rows = [
        ["Metric", "Value"],
        ["Total Rows", f"{dataset_info.get('rows', 0):,}"],
        ["Total Columns", str(dataset_info.get("columns", 0))],
        ["Missing Values", str(dataset_info.get("missing_values", {}) and sum(dataset_info["missing_values"].values()))],
        ["Duplicate Rows", str(dataset_info.get("duplicate_rows", 0))],
        ["Memory Usage", f"{dataset_info.get('memory_usage_kb', 0):.1f} KB"],
        ["Data Completeness", f"{kpis.get('completeness_pct', 100)}%"],
    ]

    t_overview = Table(overview_rows, colWidths=[3.0 * inch, 3.0 * inch])
    t_overview.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), DARK_BLUE),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_BLUE, colors.white]),
                ("GRID", (0, 0), (-1, -1), 0.4, MID_GRAY),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(t_overview)
    story.append(Spacer(1, 10))

    # ── Column Types ─────────────────────────────────────────────────────────
    col_types = dataset_info.get("column_types", {})
    if col_types:
        story.append(Paragraph("2. Column Definitions", s["section"]))
        col_rows = [["Column Name", "Data Type", "Missing Values"]]
        missing_vals = dataset_info.get("missing_values", {})
        for col, ctype in col_types.items():
            mv = missing_vals.get(col, 0)
            col_rows.append([col, ctype.capitalize(), str(mv) if mv > 0 else "None"])

        col_w = [3.0 * inch, 1.5 * inch, 1.5 * inch]
        t_cols = Table(col_rows, colWidths=col_w)
        t_cols.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), CYAN),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("ALIGN", (0, 0), (0, -1), "LEFT"),
                    ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_GRAY, colors.white]),
                    ("GRID", (0, 0), (-1, -1), 0.4, MID_GRAY),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LEFTPADDING", (0, 0), (0, -1), 8),
                ]
            )
        )
        story.append(t_cols)
        story.append(Spacer(1, 10))

    # ── KPI Statistics ────────────────────────────────────────────────────────
    col_stats = kpis.get("column_stats", {})
    if col_stats:
        story.append(Paragraph("3. Numeric Column Statistics", s["section"]))
        stat_rows = [["Column", "Mean", "Median", "Std Dev", "Min", "Max"]]
        for col, stats in col_stats.items():
            stat_rows.append(
                [
                    col,
                    str(stats.get("mean", "N/A")),
                    str(stats.get("median", "N/A")),
                    str(stats.get("std", "N/A")),
                    str(stats.get("min", "N/A")),
                    str(stats.get("max", "N/A")),
                ]
            )

        col_w2 = [2.2 * inch, 0.9 * inch, 0.9 * inch, 0.9 * inch, 0.9 * inch, 0.9 * inch]
        t_stats = Table(stat_rows, colWidths=col_w2)
        t_stats.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), MED_BLUE),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("ALIGN", (0, 1), (0, -1), "LEFT"),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_GRAY, colors.white]),
                    ("GRID", (0, 0), (-1, -1), 0.4, MID_GRAY),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                    ("LEFTPADDING", (0, 1), (0, -1), 8),
                ]
            )
        )
        story.append(t_stats)
        story.append(Spacer(1, 10))

    # ── AI Insights ───────────────────────────────────────────────────────────
    if insights:
        story.append(Paragraph("4. AI-Generated Insights", s["section"]))
        for idx, insight in enumerate(insights, 1):
            itype = insight.get("type", "info")
            accent = _TYPE_COLORS.get(itype, INFO)
            icon = insight.get("icon", "•")
            title = insight.get("title", "")
            text = insight.get("text", "")

            row_data = [
                [
                    Paragraph(f"{icon} {idx}. {title}", s["insight_title"]),
                    Paragraph(text, s["insight_body"]),
                ]
            ]
            insight_table = Table(row_data, colWidths=[6.0 * inch])
            insight_table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                        ("LEFTPADDING", (0, 0), (-1, -1), 10),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                        ("TOPPADDING", (0, 0), (-1, -1), 6),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                        ("LINEAFTER", (0, 0), (0, -1), 0),
                        ("LINEBEFORE", (0, 0), (0, 0), 3, accent),
                        ("BOX", (0, 0), (-1, -1), 0.4, MID_GRAY),
                    ]
                )
            )
            story.append(insight_table)
            story.append(Spacer(1, 5))

    # ── Footer ────────────────────────────────────────────────────────────────
    story.append(Spacer(1, 24))
    story.append(HRFlowable(width="100%", thickness=1, color=MID_GRAY))
    story.append(Spacer(1, 4))
    story.append(
        Paragraph(
            "Generated by Smart Data Analytics Dashboard  •  Confidential",
            s["footer"],
        )
    )

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
