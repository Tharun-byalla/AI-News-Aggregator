import os
from groq import Groq


def categorize_news(content):
    client = Groq(
        api_key=os.getenv("GROQ_API_KEY")
    )

    prompt = f"""
Classify the following news article into exactly ONE category.

Choose ONLY ONE from:

Technology
Business
Sports
Politics
Health
Science
Entertainment
World
Education
Other

Rules:
- Return only the category name.
- Do not add explanations.
- Do not return multiple categories.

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
        temperature=0.2,
    )

    result = response.choices[0].message.content.strip()

    allowed_categories = [
        "Technology",
        "Business",
        "Sports",
        "Politics",
        "Health",
        "Science",
        "Entertainment",
        "World",
        "Education",
        "Other",
    ]

    for category in allowed_categories:
        if result.lower() == category.lower():
            return category

    return "Other"