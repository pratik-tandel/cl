from typing import List

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.documents import ProcessResponse
from app.services.ai import extract_summary
from app.services.ocr import extract_text

router = APIRouter()

ALLOWED_TYPES = {"application/pdf", "image/png", "image/jpeg", "image/tiff", "image/tif"}


@router.post("/process-documents", response_model=ProcessResponse)
async def process_documents(files: List[UploadFile] = File(...)):
    if not files:
        raise HTTPException(status_code=400, detail="No files provided.")

    for f in files:
        if f.content_type not in ALLOWED_TYPES:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file type '{f.content_type}' in '{f.filename}'. "
                       f"Accepted: PDF, PNG, JPEG, TIFF.",
            )

    # Read all files into memory (no persistence)
    file_data = []
    for f in files:
        content = await f.read()
        file_data.append({"content": content, "content_type": f.content_type})

    # OCR — each file produces a list of pages; page numbers restart per file
    # We re-number them globally so the AI sees sequential pages
    all_pages = []
    page_offset = 0
    for fd in file_data:
        pages = await extract_text(fd["content"], fd["content_type"])
        for page in pages:
            page.page_number += page_offset
        page_offset += len(pages)
        all_pages.extend(pages)

    # AI extraction
    summary = await extract_summary(all_pages)

    return ProcessResponse(pages=all_pages, summary=summary)
