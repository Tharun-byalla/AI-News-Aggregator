from django.db import models
from django.conf import settings


class ReadingHistory(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reading_history"
    )

    title = models.CharField(max_length=500)

    description = models.TextField(blank=True)

    url = models.URLField()

    image = models.URLField(blank=True)

    source = models.CharField(max_length=255, blank=True)

    category = models.CharField(max_length=100, blank=True)

    viewed_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "url"],
                name="unique_user_article_history"
            )
        ]

    def __str__(self):
        return self.title