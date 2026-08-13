
import os

from groq import Groq


def extract_keywords(content):
    client = Groq(
        api_key=os.getenv("GROQ_API_KEY")
    )

    prompt = f"""
Extract the 5 most important keywords from the following news article.

Rules:
- Return exactly 5 keywords.
- Keywords should be short.
- Do not add explanations.
- Return only the keywords separated by commas.

Article:
{content}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
        temperature=0.2,
    )

    result = response.choices[0].message.content

    keywords = [
        keyword.strip()
        for keyword in result.split(",")
        if keyword.strip()
    ]

    return keywords[:5]

