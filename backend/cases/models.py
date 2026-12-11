from django.db import models


class Case(models.Model):
    case_number = models.CharField(max_length=50, unique=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    investigator = models.CharField(max_length=255, blank=True)

    STATUS_CHOICES = [
        ('Open', 'Open'),
        ('Under Investigation', 'Under Investigation'),
        ('Closed', 'Closed'),
    ]

    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='Open'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.case_number} - {self.title}"


class Person(models.Model):
    case = models.ForeignKey(
        Case,
        on_delete=models.CASCADE,
        related_name='persons'
    )
    name = models.CharField(max_length=255)
    role = models.CharField(max_length=100)
    age = models.PositiveIntegerField(null=True, blank=True)
    contact_details = models.TextField(blank=True)
    address = models.TextField(blank=True)
    photograph = models.ImageField(
        upload_to='persons/',
        null=True,
        blank=True
    )
    additional_details = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.role}"