from django.urls import path

from .views import (
    AIChatAPIView,
    AIChatHistoryAPIView,
    AIChatAllHistoryAPIView,
    AIChatDeleteAPIView,
)


urlpatterns = [

    # ============================================================
    # CREATE AI CHAT
    # POST /api/ai-chat/
    # ============================================================

    path(
        "",
        AIChatAPIView.as_view(),
        name="ai-chat",
    ),

    # ============================================================
    # ALL CHAT HISTORY
    # GET /api/ai-chat/history/
    # ============================================================

    path(
        "history/",
        AIChatAllHistoryAPIView.as_view(),
        name="ai-chat-all-history",
    ),

    # ============================================================
    # ARTICLE CHAT HISTORY
    #
    # GET:
    # /api/ai-chat/history/1/
    #
    # DELETE:
    # /api/ai-chat/history/1/
    # ============================================================

    path(
        "history/<int:news_id>/",
        AIChatHistoryAPIView.as_view(),
        name="ai-chat-history",
    ),

    # ============================================================
    # DELETE ONE CHAT
    # DELETE /api/ai-chat/5/
    # ============================================================

    path(
        "<int:chat_id>/",
        AIChatDeleteAPIView.as_view(),
        name="ai-chat-delete",
    ),
]