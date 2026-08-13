from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import summarize_news


class NewsSummaryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content = request.data.get("content")

        if not content:
            return Response(
                {"error": "Content is required"},
                status=400
            )

        summary = summarize_news(content)

        return Response({
            "summary": summary
        })