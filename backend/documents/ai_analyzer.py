from google import genai
from django.conf import settings


def analyze_document(extracted_text):
    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=f"Analyze this document and identify its key information:\n\n{extracted_text}"
    )

    return response.text