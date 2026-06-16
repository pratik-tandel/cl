import asyncio
import os
from io import BytesIO
from typing import List

import boto3
from pypdf import PdfReader, PdfWriter

from app.schemas.documents import OcrPage


def _make_client():
    return boto3.client(
        "textract",
        region_name=os.getenv("AWS_REGION", "ap-southeast-2"),
        aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
        aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    )


def _parse_blocks(blocks: list, page_num: int) -> OcrPage:
    lines = [b for b in blocks if b.get("BlockType") == "LINE"]
    if not lines:
        return OcrPage(page_number=page_num, text="", confidence=0.0)
    text = "\n".join(b.get("Text", "") for b in lines)
    avg_conf = sum(b.get("Confidence", 0.0) for b in lines) / len(lines) / 100.0
    return OcrPage(page_number=page_num, text=text, confidence=round(avg_conf, 3))


async def _call_textract(content: bytes, page_num: int) -> OcrPage:
    client = _make_client()
    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None,
        lambda: client.detect_document_text(Document={"Bytes": content}),
    )
    return _parse_blocks(response.get("Blocks", []), page_num)


async def extract_text(content: bytes, content_type: str) -> List[OcrPage]:
    if content_type != "application/pdf":
        page = await _call_textract(content, 1)
        return [page]

    # Split multi-page PDF into single-page PDFs, process each page concurrently
    reader = PdfReader(BytesIO(content))
    tasks = []
    for i, pdf_page in enumerate(reader.pages, 1):
        writer = PdfWriter()
        writer.add_page(pdf_page)
        buf = BytesIO()
        writer.write(buf)
        tasks.append(_call_textract(buf.getvalue(), i))

    return list(await asyncio.gather(*tasks))
