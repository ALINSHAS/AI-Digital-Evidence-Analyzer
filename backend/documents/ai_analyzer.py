
import time
import logging
import mimetypes
from pathlib import Path

from google import genai
from google.genai import errors, types
from django.conf import settings

logger = logging.getLogger(__name__)


def analyze_document(extracted_text, image_path=None):
    if not extracted_text and not image_path:
        raise ValueError("No evidence available for analysis.")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    prompt = """
You are an expert AI Digital Forensic Analysis Assistant.

Analyze all supplied evidence carefully.

If an original image is supplied:
- Inspect the entire image visually.
- Identify visible objects, people, documents, screenshots,
  logos, symbols, handwriting, locations and other relevant details.
- Describe visible text and information that OCR may have missed.
- Examine relationships between visible items where supported.
- Identify potentially relevant visual inconsistencies.
- Do not invent details or identify unknown people.
- Clearly distinguish visual observations from interpretations.

Combine visual observations with extracted OCR text.
Do not treat OCR errors as confirmed evidence.

Generate a professional report using EXACTLY these 12 sections:

# DIGITAL EVIDENCE ANALYSIS REPORT

## 1. EXECUTIVE SUMMARY
Summarize the evidence and important observations.

## 2. DOCUMENT OVERVIEW
Include document type, purpose, dates, people, organizations,
locations and identifiers where available.

## 3. KEY INFORMATION
Use a Markdown table:

| Category | Extracted Information |
|---|---|
| Names | |
| Dates | |
| Amounts | |
| Reference Numbers | |
| Organizations | |
| Locations | |

## 4. KEY FINDINGS
For each finding include:
- Finding
- Supporting Evidence
- Significance
- Severity: HIGH / MEDIUM / LOW / INFORMATIONAL

## 5. CRITICAL RED FLAGS
Identify serious concerns requiring human verification.
If none are identified, explicitly say so.

## 6. MISSING INFORMATION
List unavailable information and additional evidence
that could help verify it.

## 7. CONTRADICTIONS AND INCONSISTENCIES
Use a table:

| Detail A | Detail B | Identified Inconsistency |
|---|---|---|

Distinguish actual contradictions from disagreements.

## 8. SUSPICIOUS INDICATORS
Separate:
- Extracted Fact
- Potential Concern
- Why It Matters

Do not treat missing metadata alone as proof of suspicious activity.

## 9. TIMELINE OF EVENTS
Use a chronological table:

| Date and Time | Event | Supporting Evidence |
|---|---|---|

Never invent dates or convert relative dates without a
confirmed reference date. Mark uncertain dates as unclear.

## 10. INVESTIGATION RECOMMENDATIONS
Give practical, prioritized verification steps.
Recommend checking original files and independent records.

## 11. FINAL ASSESSMENT
Summarize observations, concerns and uncertainties.

## 12. ANALYSIS LIMITATIONS
Explain limitations caused by OCR, image quality,
incomplete records, missing metadata and AI interpretation.

MANDATORY RULES:

1. Always generate all 12 sections in order.
2. Never invent facts, dates, names or evidence.
3. Distinguish facts, interpretations and assumptions.
4. Never declare guilt, fraud, forgery or authenticity.
5. Every important finding must have supporting evidence.
6. Treat findings as preliminary investigative leads.
7. Do not claim a payment occurred merely because
   a transaction note exists.
8. If information is unavailable, say so explicitly.
9. Finish with section 12.

EXTRACTED EVIDENCE TEXT:
"""

    prompt += extracted_text or "No OCR text was extracted."

    contents = [prompt]

    # Attach the original image for visual analysis.
    if image_path:
        image_file = Path(image_path)

        if not image_file.is_file():
            raise ValueError("Original evidence image was not found.")

        mime_type, _ = mimetypes.guess_type(str(image_file))

        if mime_type not in ["image/jpeg", "image/png", "image/webp"]:
            raise ValueError("Unsupported image format for Gemini analysis.")

        image_bytes = image_file.read_bytes()

        image_part = types.Part.from_bytes(
            data=image_bytes,
            mime_type=mime_type
        )

        contents.append(image_part)

    # Retry temporary Gemini server errors.
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=contents
            )

            if not response.text or not response.text.strip():
                raise ValueError("Gemini returned an empty analysis.")

            return response.text

        except errors.ServerError:
            logger.exception(
                "Gemini server error. Attempt %s of 3",
                attempt + 1
            )

            if attempt == 2:
                raise

            time.sleep(2 ** (attempt + 1))
