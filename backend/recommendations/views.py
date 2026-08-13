from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Recommendation
from .serializers import RecommendationSerializer


# ============================================================
# GET USER RECOMMENDATIONS
# ============================================================

class RecommendationListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        recommendations = (
            Recommendation.objects
            .filter(user=request.user)
            .select_related("news")
            .order_by("-recommended_at")
        )

        serializer = RecommendationSerializer(
            recommendations,
            many=True
        )

        return Response(serializer.data)


# ============================================================
# GENERATE RECOMMENDATIONS
# ============================================================

class GenerateRecommendationsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        # Import here to avoid circular imports
        from .services import generate_recommendations

        try:

            limit = request.data.get("limit", 10)

            try:
                limit = int(limit)
            except (TypeError, ValueError):
                limit = 10

            limit = max(1, min(limit, 20))

            recommendations = generate_recommendations(
                user=request.user,
                limit=limit
            )

            serializer = RecommendationSerializer(
                recommendations,
                many=True
            )

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        except Exception as e:

            print(
                "Recommendation generation error:",
                str(e)
            )

            return Response(
                {
                    "error": "Unable to generate recommendations.",
                    "details": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ============================================================
# MARK RECOMMENDATION AS READ
# ============================================================

class MarkRecommendationReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        try:

            recommendation = Recommendation.objects.get(
                pk=pk,
                user=request.user
            )

        except Recommendation.DoesNotExist:

            return Response(
                {
                    "error": "Recommendation not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        recommendation.is_read = True
        recommendation.save(
            update_fields=["is_read"]
        )

        serializer = RecommendationSerializer(
            recommendation
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

