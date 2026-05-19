import httpx
from google.auth.aio.transport import aiohttp

from app.config.settings import Settings, settings


class Embedder:
    JINA_URL = "https://api.jina.ai/v1/embeddings"
    MODEL = "jina-embeddings-v2-base-ko"

    @staticmethod
    async def embed(text: str) -> list[float]:
        async with httpx.AsyncClient() as client:
            response = await client.post(Embedder.JINA_URL,
                                         headers={
                                             "Authorization": f"Bearer {settings.JINA_API_KEY}",
                                             "Content-Type": "application/json",
                                         },
                                         json={
                                             "model": Embedder.MODEL,
                                             "input": [text],
                                         },

                                         timeout=30.0,
                                         )
            response.raise_for_status()
            data = response.json()
            try:
                return data["data"][0]["embedding"]
            except (KeyError,IndexError):
                raise ValueError(f"{data} 는 원하는 응답의 형식이 아닙니다 ")