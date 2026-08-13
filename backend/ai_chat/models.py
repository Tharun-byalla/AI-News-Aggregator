from django.db import models
from django.conf import settings


class AIChat(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_chats"
    )

    news = models.ForeignKey(
        "news.News",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="ai_chats"
    )

    question = models.TextField()

    answer = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} - {self.question[:50]}"