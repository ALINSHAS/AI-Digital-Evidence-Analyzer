
import easyocr
import fitz
import cv2

from pypdf import PdfReader
from docx import Document


# Initialize EasyOCR once
reader = easyocr.Reader(['en'], gpu=False)


def extract_pdf_text(file_path):
    """Extract text from PDF; use OCR for scanned PDFs."""
    try:
        pdf = PdfReader(file_path)
        text = ""

        for page in pdf.pages:
            text += (page.extract_text() or "") + "\n"

        # If PDF has no selectable text, use OCR
        if not text.strip():
            doc = fitz.open(file_path)

            for page in doc:
                pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
                image_bytes = pix.tobytes("png")

                results = reader.readtext(image_bytes, detail=0)
                text += "\n".join(results) + "\n"

            doc.close()

        return text.strip()

    except Exception as e:
        raise ValueError(f"PDF extraction failed: {e}")


def extract_docx_text(file_path):
    """Extract text from DOCX files."""
    try:
        document = Document(file_path)

        text = "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

        return text.strip()

    except Exception as e:
        raise ValueError(f"DOCX extraction failed: {e}")


def extract_image_text(file_path):
    """Extract text from images using image preprocessing and OCR."""
    try:
        image = cv2.imread(str(file_path))

        if image is None:
            raise ValueError("Unable to read image file.")

        # Enlarge image for better OCR
        image = cv2.resize(
            image,
            None,
            fx=2,
            fy=2,
            interpolation=cv2.INTER_CUBIC
        )

        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Improve contrast
        gray = cv2.convertScaleAbs(
            gray,
            alpha=1.5,
            beta=10
        )

        # Perform OCR
        results = reader.readtext(
            gray,
            detail=0,
            paragraph=True
        )

        return "\n".join(results).strip()

    except Exception as e:
        raise ValueError(f"Image OCR failed: {e}")
