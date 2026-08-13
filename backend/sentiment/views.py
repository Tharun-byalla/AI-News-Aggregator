from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import analyze_sentiment


class SentimentAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        content = request.data.get("content")

        if not content:
            return Response(
                {
                    "error": "Content is required"
                },
                status=400
            )

        try:

            result = analyze_sentiment(content)

            return Response(
                {
                    "sentiment": result.get("sentiment"),
                    "confidence": result.get("confidence"),
                    "reason": result.get("reason")
                },
                status=200
            )

        except Exception as e:

            return Response(
                {
                    "error": str(e)
                },
                status=500
            )
