from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import explain_news


class NewsExplanationAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content = request.data.get("content")

        # Check content
        if not content or not content.strip():
            return Response(
                {
                    "error": "Content is required."
                },
                status=400
            )

        try:
            # Call AI service
            result = explain_news(content)

            # Validate result
            if not isinstance(result, dict):
                return Response(
                    {
                        "error": "Explanation service returned invalid data."
                    },
                    status=500
                )

            explanation = result.get(
                "explanation",
                "No explanation generated."
            )

            key_points = result.get(
                "key_points",
                []
            )

            # Make sure key_points is a list
            if not isinstance(key_points, list):
                key_points = []

            return Response(
                {
                    "explanation": explanation,
                    "key_points": key_points
                },
                status=200
            )

        except Exception as e:
            print("===================================")
            print("EXPLANATION ERROR:")
            print(str(e))
            print("===================================")

            return Response(
                {
                    "error": str(e)
                },
                status=500
            )