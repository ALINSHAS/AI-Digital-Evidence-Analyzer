
import os
import logging

from django.http import FileResponse
from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.exceptions import NotFound

from .models import Document
from .serializers import DocumentSerializer
from .extractors import (
    extract_pdf_text,
    extract_docx_text,
    extract_image_text
)
from .ai_analyzer import analyze_document

logger = logging.getLogger(__name__)


class DocumentListView(generics.ListCreateAPIView):
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = ['title']
    ordering_fields = ['uploaded_at', 'title']
    ordering = ['-uploaded_at']

    def get_queryset(self):
        queryset = super().get_queryset()

        file_type = self.request.query_params.get('file_type')
        status_filter = self.request.query_params.get('status')

        if file_type:
            queryset = queryset.filter(file_type__iexact=file_type)

        if status_filter:
            queryset = queryset.filter(status__iexact=status_filter)

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        document = serializer.save()

        try:
            file_path = document.file.path
            extension = document.file.name.lower().rsplit('.', 1)[-1]

            image_path = None

            if extension == 'pdf':
                extracted_text = extract_pdf_text(file_path)

            elif extension == 'docx':
                extracted_text = extract_docx_text(file_path)

            elif extension in ['jpg', 'jpeg', 'png']:
                extracted_text = extract_image_text(file_path)
                image_path = file_path

            else:
                raise ValueError('Unsupported file format.')

            if not extracted_text.strip() and not image_path:
                document.status = 'Failed'
                document.save(update_fields=['status'])

                return Response({
                    'message': 'Document uploaded, but no text could be extracted.',
                    'document': DocumentSerializer(document).data,
                    'extracted_text': '',
                    'ai_analysis': None
                }, status=status.HTTP_201_CREATED)

            document.extracted_text = extracted_text
            document.status = 'Processing'
            document.save(update_fields=['extracted_text', 'status'])

        except Exception:
            logger.exception(
                "Evidence extraction failed for document ID %s",
                document.id
            )

            document.status = 'Failed'
            document.save(update_fields=['status'])

            return Response({
                'message': 'Document uploaded, but evidence extraction failed.',
                'document': DocumentSerializer(document).data,
                'error': 'Unable to process the uploaded file.'
            }, status=status.HTTP_201_CREATED)

        # Gemini text and original image analysis
        try:
            ai_result = analyze_document(
                extracted_text,
                image_path=image_path
            )

            if not ai_result or not ai_result.strip():
                raise ValueError('Gemini returned an empty analysis.')

            document.ai_analysis = ai_result
            document.status = 'Completed'
            document.save(update_fields=['ai_analysis', 'status'])

            return Response({
                'message': 'Evidence extracted and AI forensic analysis completed.',
                'document': DocumentSerializer(document).data,
                'extracted_text': extracted_text,
                'ai_analysis': ai_result
            }, status=status.HTTP_201_CREATED)

        except Exception:
            logger.exception(
                "Gemini analysis failed for document ID %s",
                document.id
            )

            document.status = 'Completed'
            document.save(update_fields=['status'])

            return Response({
                'message': 'Evidence extracted, but AI analysis failed.',
                'document': DocumentSerializer(document).data,
                'extracted_text': extracted_text,
                'ai_analysis': None,
                'ai_analysis_error': 'AI analysis failed. Check the Django terminal.'
            }, status=status.HTTP_201_CREATED)


class DocumentDetailView(generics.RetrieveAPIView):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer


class DocumentDownloadView(generics.GenericAPIView):
    queryset = Document.objects.all()

    def get(self, request, *args, **kwargs):
        document = self.get_object()

        try:
            filename = os.path.basename(document.file.name)

            return FileResponse(
                document.file.open('rb'),
                as_attachment=True,
                filename=filename
            )

        except (FileNotFoundError, ValueError):
            raise NotFound('Document file is missing.')


class DocumentDeleteView(generics.DestroyAPIView):
    queryset = Document.objects.all()

    def perform_destroy(self, instance):
        if instance.file:
            instance.file.delete(save=False)

        instance.delete()
