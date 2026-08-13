from rest_framework import serializers

from .models import AIChat


class ChatSerializer(serializers.ModelSerializer):

    news_title = serializers.CharField(
        source="news.title",
        read_only=True
    )

    class Meta:
        model = AIChat

        fields = [
            "id",
            "question",
            "answer",
            "news",
            "news_title",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "answer",
            "created_at",
            "updated_at",
            "news_title",
        ]