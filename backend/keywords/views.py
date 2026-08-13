from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import extract_keywords


class KeywordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        content = request.data.get("content")

        if not content:
            return Response(
                {"error": "Content is required"},
                status=400
            )

        keywords = extract_keywords(content)

        return Response({
            "keywords": keywords
        })