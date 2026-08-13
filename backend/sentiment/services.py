import os
import json

from groq import Groq


def analyze_sentiment(content):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise Exception(
            "GROQ_API_KEY is not configured."
        )

    client = Groq(
        api_key=api_key
    )

    prompt = f"""
You are an AI news sentiment analysis assistant.

Analyze the sentiment of the following news article.

Return ONLY valid JSON.

Use exactly this format:

{{
    "sentiment": "Positive",
    "confidence": 0.95,
    "reason": "Short explanation of why the article has this sentiment."
}}

Rules:

1. sentiment must be exactly one of:
   Positive
   Negative
   Neutral

2. confidence must be a number between 0 and 1.

3. reason must be short and easy to understand.

Article:

{content}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    result = response.choices[0].message.content

    # Remove accidental markdown JSON fences
    result = result.strip()

    if result.startswith("```json"):
        result = result[7:]

    if result.startswith("```"):
        result = result[3:]

    if result.endswith("```"):
        result = result[:-3]

    result = result.strip()

    return json.loads(result)

