from rest_framework import generics
from .models import Document
from .serializers import DocumentSerializer


class DocumentListView(generics.ListCreateAPIView):
    queryset = Document.objects.all().order_by('-uploaded_at')
    serializer_class = DocumentSerializer