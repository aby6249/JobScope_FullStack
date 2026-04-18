import time
from google import genai
from decouple import config

client = genai.Client(api_key=config("GEMINI_API_KEY"))

def generate_text(prompt: str) -> str:

    for attempt in range(3):

        try:

            response = client.models.generate_content(

                model="gemini-2.5-flash",

                contents=prompt,

            )

            return response.text

        except Exception as e:

            print("Gemini error:", e)

            time.sleep(3)

    return '{"error":"AI busy"}'