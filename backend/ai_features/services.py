from groq import Groq
from django.conf import settings


class GroqServiceError(Exception):
    pass


def get_client():
    api_key = getattr(settings, "GROQ_API_KEY", None)

    if not api_key:
        raise GroqServiceError(
            "GROQ_API_KEY is not configured in Django settings."
        )

    return Groq(api_key=api_key)


def ask_groq(prompt, max_tokens=500):
    try:
        client = get_client()

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an AI assistant inside a news "
                        "aggregation application. "
                        "Analyze only the article provided by the user."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.3,
            max_tokens=max_tokens
        )

        return response.choices[0].message.content.strip()

    except Exception as exc:
        print("Groq Error:", exc)
        raise GroqServiceError(str(exc)) from exc


def generate_summary(content):

    prompt = f"""
Summarize this news article.

Rules:
- Maximum 5 bullet points
- Use simple English
- Mention the most important facts
- Do not invent information
- Do not use outside information

ARTICLE:
{content}
"""

    return ask_groq(prompt, max_tokens=350)


def generate_explanation(content):

    prompt = f"""
Explain this news article in simple English.

Rules:
- Explain what happened
- Explain the important people, organizations or technology
- Explain why the article matters
- Use only information from the article
- Do not invent information
- Make it understandable for a beginner

ARTICLE:
{content}
"""

    return ask_groq(prompt, max_tokens=500)


def generate_sentiment(content):

    prompt = f"""
Analyze the sentiment of this news article.

Return exactly this format:

Sentiment: Positive/Negative/Neutral
Score: 0.00 to 1.00
Reason: short explanation

Analyze only the article.

ARTICLE:
{content}
"""

    return ask_groq(prompt, max_tokens=200)


def generate_keywords(content):

    prompt = f"""
Extract the 10 most important keywords or key phrases
from this news article.

Rules:
- Return only a comma-separated list
- Maximum 10 keywords
- Do not add explanations
- Do not invent keywords

ARTICLE:
{content}
"""

    return ask_groq(prompt, max_tokens=150)


def generate_category(content):

    prompt = f"""
Categorize this news article.

Choose exactly ONE category from:

Technology
Business
Sports
Health
Science
Politics
Entertainment
World
General

Return only the category name.

ARTICLE:
{content}
"""

    return ask_groq(prompt, max_tokens=50)