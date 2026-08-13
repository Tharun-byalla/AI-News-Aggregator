from django.contrib.auth import get_user_model
from django.db.models import Count

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from news.models import News
from bookmarks.models import Bookmark
from history.models import ReadingHistory


User = get_user_model()


class DashboardAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # =====================================================
        # BASIC COUNTS
        # =====================================================

        total_users = User.objects.count()

        total_news = News.objects.count()

        total_bookmarks = Bookmark.objects.filter(
            user=request.user
        ).count()

        total_reading_history = ReadingHistory.objects.filter(
            user=request.user
        ).count()

        # =====================================================
        # RECOMMENDATIONS
        # =====================================================

        # Your recommendation model/app may be different.
        # For now safely calculate it if the model exists.

        total_recommendations = 0

        try:

            from recommendations.models import Recommendation

            total_recommendations = Recommendation.objects.filter(
                user=request.user
            ).count()

        except (ImportError, AttributeError):

            total_recommendations = 0

        # =====================================================
        # NEWS CATEGORY ANALYTICS
        # =====================================================

        category_data = (
            News.objects
            .values("category")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        analytics = []

        for item in category_data:

            category = item["category"]

            if not category:
                category = "Uncategorized"

            analytics.append({
                "category": category,
                "count": item["count"]
            })

        # =====================================================
        # TOP CATEGORY
        # =====================================================

        if analytics:

            top_category = analytics[0]["category"]

        else:

            top_category = "N/A"

        # =====================================================
        # RESPONSE
        # =====================================================

        return Response({

            "users": total_users,

            "news": total_news,

            "bookmarks": total_bookmarks,

            "history": total_reading_history,

            "recommendations": total_recommendations,

            "top_category": top_category,

            "analytics": analytics

        })