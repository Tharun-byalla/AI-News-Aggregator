from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import categorize_news


class CategorizationAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content = request.data.get("content")

        if not content:
            return Response(
                {"error": "Content is required"},
                status=400
            )

        try:
            category = categorize_news(content)

            return Response({
                "category": category
            })

        except Exception as e:
            print("Categorization error:", str(e))

            return Response(
                {"error": "Unable to categorize article."},
                status=500
            )
