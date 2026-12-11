from rest_framework import serializers
from .models import Case, Person
from documents.serializers import DocumentSerializer


class PersonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Person
        fields = '__all__'
        read_only_fields = ['created_at']


class CaseSerializer(serializers.ModelSerializer):
    persons = PersonSerializer(many=True, read_only=True)
    documents = DocumentSerializer(many=True, read_only=True)

    class Meta:
        model = Case
        fields = '__all__'
        read_only_fields = ['created_at']