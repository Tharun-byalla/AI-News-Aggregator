import os
from groq import Groq


def ask_news_question(content, question):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise Exception(
            "GROQ_API_KEY is not configured."
        )

    client = Groq(
        api_key=api_key
    )

    prompt = f"""
You are an AI assistant for a News Aggregator application.

Answer the user's question using ONLY the provided news article.

Do not use outside information.

If the answer cannot be found in the article, clearly say:

"The answer is not available in the provided article."

NEWS ARTICLE:
{content}

USER QUESTION:
{question}

Give a clear, accurate and concise answer.
"""

    response = client.chat.completions.create(

        model="llama-3.3-70b-versatile",

        messages=[

            {
                "role": "system",
                "content": (
                    "You answer questions about news articles "
                    "accurately and only from the provided article."
                ),
            },

            {
                "role": "user",
                "content": prompt,
            },

        ],

        temperature=0.3,
    )

    return response.choices[0].message.content