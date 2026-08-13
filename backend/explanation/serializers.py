from rest_framework import serializers


class ExplainSerializer(serializers.Serializer):
    title = serializers.CharField()
    content = serializers.CharField()