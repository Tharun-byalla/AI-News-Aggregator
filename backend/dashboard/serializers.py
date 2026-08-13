from rest_framework import serializers


class DashboardSerializer(serializers.Serializer):
    total_users = serializers.IntegerField()
    total_news = serializers.IntegerField()
    total_bookmarks = serializers.IntegerField()
    total_reading_history = serializers.IntegerField()
    total_recommendations = serializers.IntegerField()
    categories = serializers.DictField()
    top_category = serializers.CharField()