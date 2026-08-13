import os
import json
import re

from groq import Groq


def explain_news(content):
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise Exception("GROQ_API_KEY is not configured.")

    if not content or not content.strip():
        raise Exception("News content is empty.")

    client = Groq(
        api_key=api_key
    )

    prompt = f"""
You are an AI news explanation assistant.

Explain the following news article in simple language that an
ordinary reader can easily understand.

Return ONLY a valid JSON object.

Do NOT use Markdown.
Do NOT use code fences.
Do NOT write anything before the JSON.
Do NOT write anything after the JSON.

The JSON must contain exactly these fields:

{{
    "explanation": "A simple explanation of the article",
    "key_points": [
        "Important point 1",
        "Important point 2",
        "Important point 3"
    ]
}}

Article:

{content}
"""

    try:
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

    except Exception as e:
        print("GROQ API ERROR:", str(e))
        raise Exception(
            f"Unable to connect to AI service: {str(e)}"
        )

    result = response.choices[0].message.content

    if not result:
        raise Exception(
            "AI returned an empty response."
        )

    result = result.strip()

    print("===================================")
    print("RAW AI EXPLANATION RESPONSE:")
    print(result)
    print("===================================")

    # Remove Markdown code fences if AI returns them
    result = re.sub(
        r"^```(?:json)?\s*",
        "",
        result,
        flags=re.IGNORECASE
    )

    result = re.sub(
        r"\s*```$",
        "",
        result
    )

    result = result.strip()

    # Find JSON object if AI adds extra text
    start = result.find("{")
    end = result.rfind("}")

    if start == -1 or end == -1:
        print("INVALID AI RESPONSE:")
        print(result)

        raise Exception(
            "AI did not return a valid JSON object."
        )

    json_text = result[start:end + 1]

    print("JSON TO PARSE:")
    print(json_text)

    try:
        data = json.loads(json_text)

    except json.JSONDecodeError as e:
        print("JSON PARSE ERROR:", str(e))
        print("INVALID JSON:")
        print(json_text)

        raise Exception(
            "AI returned invalid JSON."
        )

    # Validate explanation
    explanation = data.get("explanation", "")

    if not isinstance(explanation, str):
        explanation = str(explanation)

    explanation = explanation.strip()

    if not explanation:
        explanation = "No explanation generated."

    # Validate key points
    key_points = data.get("key_points", [])

    if not isinstance(key_points, list):
        key_points = []

    # Keep only non-empty strings
    cleaned_key_points = []

    for point in key_points:
        if point is not None:
            point = str(point).strip()

            if point:
                cleaned_key_points.append(point)

    return {
        "explanation": explanation,
        "key_points": cleaned_key_points
    }