from django.urls import path

from .views import (
    BookmarkListCreateAPIView,
    BookmarkDeleteAPIView,
)


urlpatterns = [

    path(
        "",
        BookmarkListCreateAPIView.as_view(),
        name="bookmark-list-create"
    ),

    path(
        "<int:pk>/",
        BookmarkDeleteAPIView.as_view(),
        name="bookmark-delete"
    ),

]