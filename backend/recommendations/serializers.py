from rest_framework import serializers

from .models import Recommendation


class RecommendationSerializer(
    serializers.ModelSerializer
):

    news_details = serializers.SerializerMethodField()

    class Meta:
        model = Recommendation

        fields = [
            "id",
            "user",
            "news",
            "news_details",
            "score",
            "reason",
            "is_read",
            "recommended_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "news_details",
            "recommended_at",
        ]

    def get_news_details(self, obj):

        if not obj.news:
            return None

        return {
            "id": obj.news.id,
            "title": obj.news.title,
            "description": getattr(
                obj.news,
                "description",
                ""
            ),
            "category": getattr(
                obj.news,
                "category",
                ""
            ),
            "image": getattr(
                obj.news,
                "image",
                None
            ),
            "url": getattr(
                obj.news,
                "url",
                None
            ),
            "published_at": getattr(
                obj.news,
                "published_at",
                None
            ),
        }
