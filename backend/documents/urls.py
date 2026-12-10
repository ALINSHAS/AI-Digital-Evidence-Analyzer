from django.urls import path
from .views import (
    DocumentListView,
    DocumentDetailView,
    DocumentDownloadView,
    DocumentDeleteView,
)

urlpatterns = [
    path('documents/', DocumentListView.as_view(), name='document-list'),
    path('documents/<int:pk>/', DocumentDetailView.as_view(), name='document-detail'),
    path('documents/<int:pk>/download/', DocumentDownloadView.as_view(), name='document-download'),
    path('documents/<int:pk>/delete/',DocumentDeleteView.as_view(),name='document-delete'),
]