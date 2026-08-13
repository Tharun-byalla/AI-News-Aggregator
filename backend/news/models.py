from django.db import models


class News(models.Model):

    title = models.CharField(
        max_length=500
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    category = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    image = models.URLField(
        max_length=1000,
        blank=True,
        null=True
    )

    url = models.URLField(
        max_length=1000
    )

    published_at = models.DateTimeField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title