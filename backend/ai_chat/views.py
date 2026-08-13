from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import AIChat
from .serializers import ChatSerializer
from .services import ask_news_question

from news.models import News


# ============================================================
# CREATE AI CHAT
# POST /api/ai-chat/
# ============================================================

class AIChatAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        content = request.data.get("content")
        question = request.data.get("question")
        news_id = request.data.get("news_id")

        # ----------------------------------------------------
        # VALIDATE CONTENT
        # ----------------------------------------------------

        if not content:
            return Response(
                {
                    "error": "Content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ----------------------------------------------------
        # VALIDATE QUESTION
        # ----------------------------------------------------

        if not question:
            return Response(
                {
                    "error": "Question is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # ----------------------------------------------------
        # FIND NEWS ARTICLE
        # ----------------------------------------------------

        news = None

        if news_id:

            try:

                news = News.objects.get(
                    id=news_id
                )

            except News.DoesNotExist:

                return Response(
                    {
                        "error": "News article not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

        # ----------------------------------------------------
        # ASK GROQ AI
        # ----------------------------------------------------

        try:

            answer = ask_news_question(
                content,
                question
            )

        except Exception as exc:

            print(
                "AI Chat Error:",
                exc
            )

            return Response(
                {
                    "error": "Unable to generate AI answer.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # ----------------------------------------------------
        # SAVE CHAT
        # ----------------------------------------------------

        chat = AIChat.objects.create(
            user=request.user,
            news=news,
            question=question,
            answer=answer
        )

        # ----------------------------------------------------
        # SERIALIZE
        # ----------------------------------------------------

        serializer = ChatSerializer(
            chat
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )


# ============================================================
# ARTICLE CHAT HISTORY
#
# GET    /api/ai-chat/history/<news_id>/
# DELETE /api/ai-chat/history/<news_id>/
# ============================================================

class AIChatHistoryAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # --------------------------------------------------------
    # GET ARTICLE CHAT HISTORY
    # --------------------------------------------------------

    def get(self, request, news_id):

        chats = AIChat.objects.filter(
            user=request.user,
            news_id=news_id
        ).order_by(
            "created_at"
        )

        serializer = ChatSerializer(
            chats,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # --------------------------------------------------------
    # DELETE ARTICLE CHAT HISTORY
    # --------------------------------------------------------

    def delete(self, request, news_id):

        deleted_count, _ = AIChat.objects.filter(
            user=request.user,
            news_id=news_id
        ).delete()

        return Response(
            {
                "message": "Article chat history cleared successfully.",
                "news_id": news_id,
                "deleted_count": deleted_count
            },
            status=status.HTTP_200_OK
        )


# ============================================================
# ALL CHAT HISTORY
# GET /api/ai-chat/history/
# ============================================================

class AIChatAllHistoryAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        chats = AIChat.objects.filter(
            user=request.user
        ).select_related(
            "news"
        ).order_by(
            "-created_at"
        )

        serializer = ChatSerializer(
            chats,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


# ============================================================
# DELETE ONE CHAT
# DELETE /api/ai-chat/<chat_id>/
# ============================================================

class AIChatDeleteAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, chat_id):

        try:

            chat = AIChat.objects.get(
                id=chat_id,
                user=request.user
            )

        except AIChat.DoesNotExist:

            return Response(
                {
                    "error": "Chat history not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        chat.delete()

        return Response(
            {
                "message": "Chat history deleted successfully.",
                "chat_id": chat_id
            },
            status=status.HTTP_200_OK
        )