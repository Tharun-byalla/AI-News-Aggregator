from rest_framework import generics, permissions
from .models import ReadingHistory
from .serializers import ReadingHistorySerializer


class ReadingHistoryListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = ReadingHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ReadingHistory.objects.filter(
            user=self.request.user
        ).order_by("-viewed_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ReadingHistoryDetailAPIView(generics.RetrieveDestroyAPIView):
    serializer_class = ReadingHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ReadingHistory.objects.filter(
            user=self.request.user
        )