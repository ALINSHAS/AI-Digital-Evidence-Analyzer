
import os
import logging

from django.http import FileResponse
from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.exceptions import NotFound

from .ai_analyzer import analyze_document
from .models import Document
from .serializers import DocumentSerializer
from .extractors import (
    extract_pdf_text,
    extract_docx_text,
    extract_image_text
)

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

        # Step 1: Extract text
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

            if not extracted_text.strip():
                document.status = 'Failed'
                document.save(update_fields=['status'])

                return Response({
                    'message': 'Document uploaded, but no text could be extracted.',
                    'document': DocumentSerializer(document).data,
                    'extracted_text': extracted_text,
                    'ai_analysis': None
                }, status=status.HTTP_201_CREATED)

            document.extracted_text = extracted_text
            document.save(update_fields=['extracted_text'])

        except Exception:
            logger.exception(
                "OCR processing failed for document ID %s",
                document.id
            )

            document.status = 'Failed'
            document.save(update_fields=['status'])

            return Response({
                'message': 'Document uploaded, but text extraction failed.',
                'document': DocumentSerializer(document).data,
                'extracted_text': None,
                'ai_analysis': None,
                'error': 'Unable to extract text. Please try again.'
            }, status=status.HTTP_201_CREATED)

        # Step 2: Gemini AI analysis
        try:
            ai_result = analyze_document(extracted_text)

            if not ai_result or not ai_result.strip():
                raise ValueError('AI returned an empty analysis.')

            document.ai_analysis = ai_result
            document.status = 'Completed'
            document.save(update_fields=['ai_analysis', 'status'])

        except Exception:
            logger.exception(
                "Gemini analysis failed for document ID %s",
                document.id
            )

            document.status = 'Failed'
            document.save(update_fields=['status'])

            return Response({
                'message': 'Text extracted, but AI analysis failed.',
                'document': DocumentSerializer(document).data,
                'extracted_text': extracted_text,
                'ai_analysis': None,
                'error': 'AI analysis could not be completed.'
            }, status=status.HTTP_201_CREATED)

        # Step 3: Return results
        return Response({
            'message': 'Document uploaded and analyzed successfully.',
            'document': DocumentSerializer(document).data,
            'extracted_text': extracted_text,
            'ai_analysis': document.ai_analysis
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
