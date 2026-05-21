from google import genai
from app.config.settings import settings


class AIClient:
    _client = None

    @classmethod
    def get_client(cls):
        if cls._client is None:
            cls._client = genai.Client(api_key=settings.GEMINI_API_KEY)
        return cls._client

    @staticmethod
    async def chat(messages: list[dict], system_prompt: str) -> str:
        client = AIClient.get_client()
        history = []
        for msg in messages[:-1]:
            history.append(
                genai.types.Content(
                    role=msg["role"],
                    parts=[genai.types.Part(text=msg["content"])]
                )
            )

        response = client.models.generate_content(
            model="gemini-2.5-flash-lite",
            contents=history + [
                genai.types.Content(
                    role="user",
                    parts=[genai.types.Part(text=system_prompt + "\n\n" + messages[-1]["content"])]
                )
            ]
        )
        return response.text