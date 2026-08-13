from django.urls import path
from .views import CategorizationAPIView


urlpatterns = [
    path(
        "",
        CategorizationAPIView.as_view(),
        name="categorization",
    ),
]