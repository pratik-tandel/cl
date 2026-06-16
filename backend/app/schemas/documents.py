from pydantic import BaseModel
from typing import List, Optional


class OcrPage(BaseModel):
    page_number: int
    text: str
    confidence: float


class SummaryItem(BaseModel):
    text: str
    page: Optional[int] = None


class PatientSummary(BaseModel):
    reason_for_referral: Optional[str] = None
    allergies: List[SummaryItem] = []
    medications: List[SummaryItem] = []
    medical_history: List[SummaryItem] = []
    social_history: List[SummaryItem] = []
    timeline: List[SummaryItem] = []
    unresolved_text: List[SummaryItem] = []


class ProcessResponse(BaseModel):
    pages: List[OcrPage]
    summary: PatientSummary
