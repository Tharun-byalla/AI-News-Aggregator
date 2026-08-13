from rest_framework import serializers


class CategorizationSerializer(serializers.Serializer):
    title = serializers.CharField()
    content = serializers.CharField()