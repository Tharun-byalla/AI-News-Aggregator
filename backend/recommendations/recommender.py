from news.models import News
from bookmarks.models import Bookmark
from history.models import ReadingHistory


def generate_recommendations(user):
    categories = set()

    # Categories from reading history
    history = ReadingHistory.objects.filter(user=user)

    for item in history:
        if item.category:
            categories.add(item.category)

    # Categories from bookmarks
    bookmarks = Bookmark.objects.filter(user=user)

    for item in bookmarks:
        if hasattr(item, "category") and item.category:
            categories.add(item.category)

    # If no interests yet, return latest news
    if not categories:
        news = News.objects.order_by("-published_at")[:10]
    else:
        news = News.objects.filter(
            category__in=categories
        ).order_by("-published_at")

    recommendations = []
    seen_urls = set()

    for article in news:
        if article.url not in seen_urls:
            recommendations.append({
                "title": article.title,
                "description": article.description,
                "category": article.category,
                "url": article.url,
                "source": article.source,
                "published_at": article.published_at,
            })
            seen_urls.add(article.url)

    return recommendations


