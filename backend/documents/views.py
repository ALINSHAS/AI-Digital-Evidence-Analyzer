from rest_framework import generics
from rest_framework.response import Response
from .models import Document
from .serializers import DocumentSerializer
from .extractors import extract_pdf_text, extract_docx_text


class DocumentListView(generics.ListCreateAPIView):
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)

        document = Document.objects.get(id=response.data['id'])
        file_path = document.file.path

        if document.file_type.lower() == 'pdf':
            extracted_text = extract_pdf_text(file_path)
        elif document.file_type.lower() in ['docx', 'word']:
            extracted_text = extract_docx_text(file_path)
        else:
            extracted_text = ''

        return Response({
            'document': response.data,
            'extracted_text': extracted_text
        }, status=response.status_code)