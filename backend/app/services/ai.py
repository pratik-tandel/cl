import json
import os
from typing import List

from openai import AsyncOpenAI

from app.schemas.documents import OcrPage, PatientSummary, SummaryItem

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """You are a medical document analyst. Extract clinical information from patient documents.

Rules:
- Extract explicit facts only — never infer, diagnose, or recommend treatment
- Never hallucinate information not present in the text
- If information is not found, return null or an empty array
- Include the page number where each item was found when possible

Return ONLY a valid JSON object matching this exact schema (no markdown, no explanation):
{
  "reason_for_referral": string | null,
  "allergies": [{"text": string, "page": number | null}],
  "medications": [{"text": string, "page": number | null}],
  "medical_history": [{"text": string, "page": number | null}],
  "social_history": [{"text": string, "page": number | null}],
  "timeline": [{"text": string, "page": number | null}],
  "unresolved_text": [{"text": string, "page": number | null}]
}

unresolved_text: any clinically significant text that did not clearly fit the above categories."""


def _parse_items(raw: list) -> List[SummaryItem]:
    result = []
    for item in raw or []:
        if isinstance(item, str):
            result.append(SummaryItem(text=item))
        elif isinstance(item, dict):
            result.append(SummaryItem(text=item.get("text", ""), page=item.get("page")))
    return result


async def extract_summary(pages: List[OcrPage]) -> PatientSummary:
    document_text = "\n\n".join(
        f"=== Page {p.page_number} ===\n{p.text}" for p in pages
    )

    response = await client.responses.create(
        model="gpt-4o",
        instructions=SYSTEM_PROMPT,
        input=f"Extract clinical information from this patient document:\n\n{document_text}",
    )

    raw_text = response.output_text.strip()

    # Strip markdown code fences if present
    if raw_text.startswith("```"):
        parts = raw_text.split("```")
        raw_text = parts[1].lstrip("json").strip() if len(parts) > 1 else raw_text

    data = json.loads(raw_text)

    return PatientSummary(
        reason_for_referral=data.get("reason_for_referral"),
        allergies=_parse_items(data.get("allergies", [])),
        medications=_parse_items(data.get("medications", [])),
        medical_history=_parse_items(data.get("medical_history", [])),
        social_history=_parse_items(data.get("social_history", [])),
        timeline=_parse_items(data.get("timeline", [])),
        unresolved_text=_parse_items(data.get("unresolved_text", [])),
    )
