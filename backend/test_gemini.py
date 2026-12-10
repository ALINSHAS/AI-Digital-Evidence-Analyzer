import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from documents.ai_analyzer import analyze_document

text = "This is a test document containing sample evidence."

result = analyze_document(text)

print("Gemini Response:")
print(result)