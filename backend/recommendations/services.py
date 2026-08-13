from django.db.models import Q

from .models import Recommendation
from news.models import News


def generate_recommendations(user, limit=10):
    """
    Generate personalized news recommendations
    based on the user's history and bookmarks.
    """

    # --------------------------------------------------
    # 1. GET USER HISTORY
    # --------------------------------------------------

    history_news = []

    try:
        from history.models import History

        history_items = (
            History.objects
            .filter(user=user)
            .select_related("news")
            .order_by("-created_at")[:20]
        )

        history_news = [
            item.news
            for item in history_items
            if item.news
        ]

    except Exception as error:
        print("History error:", error)

    # --------------------------------------------------
    # 2. GET USER BOOKMARKS
    # --------------------------------------------------

    bookmark_news = []

    try:
        from bookmarks.models import Bookmark

        bookmark_items = (
            Bookmark.objects
            .filter(user=user)
            .select_related("news")
            .order_by("-created_at")[:20]
        )

        bookmark_news = [
            item.news
            for item in bookmark_items
            if item.news
        ]

    except Exception as error:
        print("Bookmark error:", error)

    # --------------------------------------------------
    # 3. COLLECT CATEGORIES
    # --------------------------------------------------

    categories = set()

    for article in history_news + bookmark_news:

        category = getattr(
            article,
            "category",
            None
        )

        if category:
            categories.add(
                str(category).strip()
            )

    # --------------------------------------------------
    # 4. COLLECT KEYWORDS
    # --------------------------------------------------

    keywords = set()

    for article in history_news + bookmark_news:

        title = getattr(
            article,
            "title",
            ""
        )

        if not title:
            continue

        words = (
            title
            .lower()
            .replace(",", " ")
            .replace(".", " ")
            .replace(":", " ")
            .replace(";", " ")
            .replace("!", " ")
            .replace("?", " ")
            .split()
        )

        for word in words:

            if len(word) >= 5:
                keywords.add(word)

    # --------------------------------------------------
    # 5. ARTICLES ALREADY SEEN
    # --------------------------------------------------

    seen_news_ids = {
        article.id
        for article in history_news + bookmark_news
        if article
    }

    # --------------------------------------------------
    # 6. BUILD NEWS QUERY
    # --------------------------------------------------

    query = Q()

    # Category matching
    for category in categories:

        query |= Q(
            category__iexact=category
        )

    # Keyword matching
    for keyword in list(keywords)[:15]:

        query |= Q(
            title__icontains=keyword
        )

    # --------------------------------------------------
    # 7. GET ARTICLES
    # --------------------------------------------------

    if not query:

        articles = (
            News.objects
            .all()
            .order_by(
                "-published_at",
                "-id"
            )[:limit]
        )

    else:

        articles = (
            News.objects
            .filter(query)
            .exclude(
                id__in=seen_news_ids
            )
            .order_by(
                "-published_at",
                "-id"
            )[:50]
        )

    # --------------------------------------------------
    # 8. CALCULATE SCORE
    # --------------------------------------------------

    recommendations = []

    for article in articles:

        score = 0.0

        reasons = []

        article_category = getattr(
            article,
            "category",
            None
        )

        article_title = getattr(
            article,
            "title",
            ""
        ).lower()

        # ----------------------------------------------
        # Category match
        # ----------------------------------------------

        if (
            article_category
            and str(article_category).strip()
            in categories
        ):

            score += 0.50

            reasons.append(
                "Based on your preferred category"
            )

        # ----------------------------------------------
        # Keyword match
        # ----------------------------------------------

        matched_keywords = [
            keyword
            for keyword in keywords
            if keyword in article_title
        ]

        if matched_keywords:

            score += min(
                len(matched_keywords) * 0.10,
                0.30
            )

            reasons.append(
                "Similar to articles you viewed or saved"
            )

        # ----------------------------------------------
        # Recent article
        # ----------------------------------------------

        if score == 0:

            score = 0.20

            reasons.append(
                "Recent news recommendation"
            )

        score = min(
            score,
            1.0
        )

        reason = " • ".join(
            reasons
        )

        recommendations.append(
            (
                article,
                score,
                reason
            )
        )

    # --------------------------------------------------
    # 9. SORT BY SCORE
    # --------------------------------------------------

    recommendations.sort(
        key=lambda item: item[1],
        reverse=True
    )

    recommendations = recommendations[:limit]

    # --------------------------------------------------
    # 10. SAVE RECOMMENDATIONS
    # --------------------------------------------------

    saved_recommendations = []

    for article, score, reason in recommendations:

        recommendation, created = (
            Recommendation.objects.update_or_create(
                user=user,
                news=article,
                defaults={
                    "score": score,
                    "reason": reason,
                }
            )
        )

        saved_recommendations.append(
            recommendation
        )

    return saved_recommendations