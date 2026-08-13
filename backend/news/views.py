from django.db.models import Q

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import News


# ============================================================
# NEWS LIST / SEARCH / FILTER
# ============================================================

class RecentNewsAPIView(APIView):

    def get(self, request):

        # ----------------------------------------------------
        # GET PARAMETERS
        # ----------------------------------------------------

        search = request.GET.get("search", "").strip()
        category = request.GET.get("category", "").strip()
        sort = request.GET.get("sort", "latest").strip()

        # ----------------------------------------------------
        # BASE QUERY
        # ----------------------------------------------------

        news = News.objects.all()

        # ----------------------------------------------------
        # SEARCH
        # ----------------------------------------------------

        if search:

            news = news.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        # ----------------------------------------------------
        # CATEGORY FILTER
        # ----------------------------------------------------

        if category and category.lower() != "all":

            news = news.filter(
                category__iexact=category
            )

        # ----------------------------------------------------
        # SORTING
        # ----------------------------------------------------

        if sort == "oldest":

            news = news.order_by("published_at", "id")

        elif sort == "title":

            news = news.order_by("title")

        else:

            # Latest by default
            news = news.order_by(
                "-published_at",
                "-id"
            )

        # ----------------------------------------------------
        # LIMIT
        # ----------------------------------------------------

        news = news[:50]

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        data = []

        for item in news:

            data.append({

                "id": item.id,

                "title": item.title,

                "description": item.description,

                "category": item.category,

                "image": item.image,

                "url": item.url,

                "published_at": item.published_at,

            })

        return Response({

            "count": len(data),

            "results": data

        })


# ============================================================
# NEWS DETAIL
# ============================================================

class NewsDetailAPIView(APIView):

    def get(self, request, pk):

        try:

            news = News.objects.get(pk=pk)

        except News.DoesNotExist:

            return Response(
                {
                    "detail": "News article not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({

            "id": news.id,

            "title": news.title,

            "description": news.description,

            "category": news.category,

            "image": news.image,

            "url": news.url,

            "published_at": news.published_at,

        })