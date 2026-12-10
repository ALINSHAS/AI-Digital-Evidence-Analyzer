import easyocr
import fitz
from pypdf import PdfReader
from docx import Document
from pathlib import Path

# Initialize OCR once
reader = easyocr.Reader(['en'], gpu=False)


def extract_pdf_text(file_path):
    try:
        pdf = PdfReader(file_path)
        text = ""

        for page in pdf.pages:
            text += (page.extract_text() or "") + "\n"

        # Use OCR if PDF contains no selectable text
        if not text.strip():
            doc = fitz.open(file_path)

            for page in doc:
                pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
                image_bytes = pix.tobytes("png")
                results = reader.readtext(image_bytes)
                text += "\n".join(item[1] for item in results)

            doc.close()

        return text.strip()

    except Exception as e:
        raise ValueError(f"PDF extraction failed: {e}")


def extract_docx_text(file_path):
    try:
        document = Document(file_path)
        return "\n".join(p.text for p in document.paragraphs).strip()

    except Exception as e:
        raise ValueError(f"DOCX extraction failed: {e}")


def extract_image_text(file_path):
    try:
        results = reader.readtext(str(file_path))
        return "\n".join(item[1] for item in results)

    except Exception as e:
        raise ValueError(f"Image OCR failed: {e}")