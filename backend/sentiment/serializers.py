from rest_framework import serializers


class SentimentSerializer(serializers.Serializer):
    title = serializers.CharField()
    content = serializers.CharField()