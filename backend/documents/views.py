
from rest_framework import generics, status
from rest_framework.response import Response
from .models import Document
from .serializers import DocumentSerializer
from .extractors import (
    extract_pdf_text,
    extract_docx_text,
    extract_image_text
)


class DocumentListView(generics.ListCreateAPIView):
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        document = serializer.save()

        try:
            file_path = document.file.path
            extension = document.file.name.lower().rsplit('.', 1)[-1]

            if extension == 'pdf':
                extracted_text = extract_pdf_text(file_path)
            elif extension == 'docx':
                extracted_text = extract_docx_text(file_path)
            elif extension in ['jpg', 'jpeg', 'png']:
                extracted_text = extract_image_text(file_path)
            else:
                extracted_text = ''

            document.extracted_text = extracted_text
            document.save(update_fields=['extracted_text'])

            return Response({
                'document': DocumentSerializer(document).data,
                'extracted_text': extracted_text
            }, status=status.HTTP_201_CREATED)

        except Exception as error:
            return Response({
                'document': DocumentSerializer(document).data,
                'error': str(error)
            }, status=status.HTTP_400_BAD_REQUEST)
