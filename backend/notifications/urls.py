from django.urls import path

from .views import (
    NotificationListAPIView,
    NotificationCreateAPIView,
    NotificationMarkReadAPIView,
    NotificationMarkAllReadAPIView,
    NotificationDeleteAPIView,
)


urlpatterns = [

    path(
        "",
        NotificationListAPIView.as_view(),
        name="notifications"
    ),

    path(
        "create/",
        NotificationCreateAPIView.as_view(),
        name="notification-create"
    ),

    path(
        "<int:pk>/read/",
        NotificationMarkReadAPIView.as_view(),
        name="notification-read"
    ),

    path(
        "read-all/",
        NotificationMarkAllReadAPIView.as_view(),
        name="notification-read-all"
    ),

    path(
        "<int:pk>/delete/",
        NotificationDeleteAPIView.as_view(),
        name="notification-delete"
    ),
]