from django.db import models
from django.conf import settings


class Recommendation(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recommendations"
    )

    news = models.ForeignKey(
        "news.News",
        on_delete=models.CASCADE,
        related_name="recommendations"
    )

    score = models.FloatField(
        default=0.0
    )

    reason = models.TextField(
        blank=True,
        null=True
    )

    is_read = models.BooleanField(
        default=False
    )

    recommended_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-recommended_at"]

    def __str__(self):
        return f"{self.user} - {self.news}"