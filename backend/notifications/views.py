from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import Notification


class NotificationListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        notifications = Notification.objects.filter(
            user=request.user
        ).order_by("-created_at")

        data = []

        for notification in notifications:

            data.append({
                "id": notification.id,
                "title": notification.title,
                "message": notification.message,
                "notification_type": notification.notification_type,
                "is_read": notification.is_read,
                "created_at": notification.created_at,
            })

        unread_count = notifications.filter(
            is_read=False
        ).count()

        return Response({
            "notifications": data,
            "unread_count": unread_count
        })


class NotificationCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        title = request.data.get("title")
        message = request.data.get("message")
        notification_type = request.data.get(
            "notification_type",
            "system"
        )

        if not title or not message:

            return Response(
                {
                    "detail": "Title and message are required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        notification = Notification.objects.create(
            user=request.user,
            title=title,
            message=message,
            notification_type=notification_type
        )

        return Response(
            {
                "id": notification.id,
                "title": notification.title,
                "message": notification.message,
                "notification_type":
                    notification.notification_type,
                "is_read": notification.is_read,
                "created_at": notification.created_at,
            },
            status=status.HTTP_201_CREATED
        )


class NotificationMarkReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request, pk):

        try:

            notification = Notification.objects.get(
                id=pk,
                user=request.user
            )

        except Notification.DoesNotExist:

            return Response(
                {
                    "detail": "Notification not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        notification.is_read = True
        notification.save()

        return Response({
            "message": "Notification marked as read.",
            "id": notification.id,
            "is_read": notification.is_read
        })


class NotificationMarkAllReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request):

        updated = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).update(
            is_read=True
        )

        return Response({
            "message": "All notifications marked as read.",
            "updated_count": updated
        })


class NotificationDeleteAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        try:

            notification = Notification.objects.get(
                id=pk,
                user=request.user
            )

        except Notification.DoesNotExist:

            return Response(
                {
                    "detail": "Notification not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        notification.delete()

        return Response({
            "message": "Notification deleted successfully."
        })