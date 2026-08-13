from rest_framework import serializers


class KeywordSerializer(serializers.Serializer):
    title = serializers.CharField()
    content = serializers.CharField()