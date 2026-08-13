from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Bookmark
from .serializers import BookmarkSerializer


class BookmarkListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # GET
    # Get bookmarks belonging to logged-in user
    def get(self, request):

        bookmarks = Bookmark.objects.filter(
            user=request.user
        ).order_by("-created_at")

        serializer = BookmarkSerializer(
            bookmarks,
            many=True
        )

        return Response(serializer.data)


    # POST
    # Create bookmark
    def post(self, request):

        serializer = BookmarkSerializer(
            data=request.data
        )

        if serializer.is_valid():

            bookmark = serializer.save(
                user=request.user
            )

            return Response(
                BookmarkSerializer(bookmark).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class BookmarkDeleteAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        try:

            bookmark = Bookmark.objects.get(
                id=pk,
                user=request.user
            )

        except Bookmark.DoesNotExist:

            return Response(
                {
                    "detail": "Bookmark not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        bookmark.delete()

        return Response(
            {
                "detail": "Bookmark deleted successfully."
            },
            status=status.HTTP_204_NO_CONTENT
        )