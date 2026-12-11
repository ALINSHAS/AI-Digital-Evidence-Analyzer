from django.urls import path
from .views import CaseListCreateView, CaseDetailView
from .views import PersonListCreateView, PersonDetailView
urlpatterns = [
    path('', CaseListCreateView.as_view(), name='case-list-create'),
    path('<int:pk>/', CaseDetailView.as_view(), name='case-detail'),
    path('persons/', PersonListCreateView.as_view(), name='person-list-create'),
    path('persons/<int:pk>/', PersonDetailView.as_view(), name='person-detail'),
]