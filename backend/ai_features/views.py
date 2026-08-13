from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .services import (
    generate_summary,
    generate_explanation,
    generate_sentiment,
    generate_keywords,
    generate_category,
    GroqServiceError,
)


# =========================================================
# HELPER
# =========================================================

def get_article_text(request):

    title = request.data.get("title", "")
    description = request.data.get("description", "")
    content = request.data.get("content", "")

    text = f"""
TITLE:
{title}

DESCRIPTION:
{description}

CONTENT:
{content}
""".strip()

    return text


# =========================================================
# SUMMARY
# =========================================================

class NewsSummaryAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        text = get_article_text(request)

        if not text:
            return Response(
                {
                    "error": "Article content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            result = generate_summary(text)

            return Response(
                {
                    "summary": result
                },
                status=status.HTTP_200_OK
            )

        except GroqServiceError as exc:

            return Response(
                {
                    "error": "Unable to generate summary.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# EXPLANATION
# =========================================================

class NewsExplanationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        text = get_article_text(request)

        if not text:
            return Response(
                {
                    "error": "Article content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            result = generate_explanation(text)

            return Response(
                {
                    "explanation": result
                },
                status=status.HTTP_200_OK
            )

        except GroqServiceError as exc:

            return Response(
                {
                    "error": "Unable to generate explanation.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# SENTIMENT
# =========================================================

class NewsSentimentAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        text = get_article_text(request)

        if not text:
            return Response(
                {
                    "error": "Article content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            result = generate_sentiment(text)

            return Response(
                {
                    "sentiment": result
                },
                status=status.HTTP_200_OK
            )

        except GroqServiceError as exc:

            return Response(
                {
                    "error": "Unable to analyze sentiment.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# KEYWORDS
# =========================================================

class NewsKeywordsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        text = get_article_text(request)

        if not text:
            return Response(
                {
                    "error": "Article content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            result = generate_keywords(text)

            keywords = [
                keyword.strip()
                for keyword in result.split(",")
                if keyword.strip()
            ]

            return Response(
                {
                    "keywords": keywords
                },
                status=status.HTTP_200_OK
            )

        except GroqServiceError as exc:

            return Response(
                {
                    "error": "Unable to extract keywords.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# CATEGORIZATION
# =========================================================

class NewsCategorizationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        text = get_article_text(request)

        if not text:
            return Response(
                {
                    "error": "Article content is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            result = generate_category(text)

            return Response(
                {
                    "category": result
                },
                status=status.HTTP_200_OK
            )

        except GroqServiceError as exc:

            return Response(
                {
                    "error": "Unable to categorize article.",
                    "details": str(exc)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )