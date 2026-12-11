from rest_framework import generics
from .models import Case, Person
from .serializers import CaseSerializer, PersonSerializer


class CaseListCreateView(generics.ListCreateAPIView):
    queryset = Case.objects.all().order_by('-created_at')
    serializer_class = CaseSerializer


class CaseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Case.objects.all()
    serializer_class = CaseSerializer


class PersonListCreateView(generics.ListCreateAPIView):
    serializer_class = PersonSerializer

    def get_queryset(self):
        queryset = Person.objects.all()
        case_id = self.request.query_params.get('case')

        if case_id:
            queryset = queryset.filter(case_id=case_id)

        return queryset


class PersonDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Person.objects.all()
    serializer_class = PersonSerializer