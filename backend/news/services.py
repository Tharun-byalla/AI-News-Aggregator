import os
import requests
from dotenv import load_dotenv

from .models import News


load_dotenv()

NEWS_API_KEY = os.getenv("NEWS_API_KEY")


def fetch_and_save_news(category=None, query=None):

    url = "https://newsapi.org/v2/top-headlines"

    params = {
        "apiKey": NEWS_API_KEY,
        "country": "us",
        "pageSize": 10,
    }

    if category:
        params["category"] = category

    if query:
        url = "https://newsapi.org/v2/everything"

        params = {
            "apiKey": NEWS_API_KEY,
            "q": query,
            "pageSize": 10,
            "sortBy": "publishedAt",
        }

    response = requests.get(
        url,
        params=params,
        timeout=10
    )

    response.raise_for_status()

    articles = response.json().get("articles", [])

    for article in articles:

        article_url = article.get("url")

        if not article_url:
            continue

        News.objects.get_or_create(
            url=article_url,

            defaults={
                "title": article.get("title") or "Untitled",

                "description": article.get("description"),

                "image": article.get("urlToImage"),

                "published_at": article.get("publishedAt"),

                "category": category or "General",
            },
        )

    return News.objects.all().order_by("-published_at")