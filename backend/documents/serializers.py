
from rest_framework import serializers
from .models import Document
import os


class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = '__all__'
        read_only_fields = [
            'file_type',
            'uploaded_at',
            'status',
            'extracted_text',
            'ai_analysis'
        ]

    def get_file_url(self, obj):
        request = self.context.get('request')

        if obj.file:
            url = obj.file.url
            return request.build_absolute_uri(url) if request else url

        return None

    def validate_file(self, value):
        allowed_extensions = ['pdf', 'docx', 'jpg', 'jpeg', 'png']
        max_size = 10 * 1024 * 1024

        extension = os.path.splitext(value.name)[1].lower().replace('.', '')

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only PDF, DOCX, JPG, JPEG and PNG files are allowed."
            )

        if value.size > max_size:
            raise serializers.ValidationError(
                "File size cannot exceed 10 MB."
            )

        return value

    def create(self, validated_data):
        file = validated_data.get('file')
        extension = os.path.splitext(file.name)[1].lower().replace('.', '')
        validated_data['file_type'] = extension.upper()

        return super().create(validated_data)
