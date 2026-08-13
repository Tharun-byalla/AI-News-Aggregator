from rest_framework import serializers
from .models import ReadingHistory


class ReadingHistorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ReadingHistory
        fields = "__all__"
        read_only_fields = ["user", "viewed_at"]