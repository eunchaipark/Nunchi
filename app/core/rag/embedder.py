import httpx
from app.config.settings import settings


class Embedder:
    JINA_URL = "https://api.jina.ai/v1/embeddings"
    MODEL = "jina-embeddings-v3"  # 최신 안정 버전

    @staticmethod
    async def embed(text: str) -> list[float]:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                Embedder.JINA_URL,
                headers={
                    "Authorization": f"Bearer {settings.JINA_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": Embedder.MODEL,
                    "task": "text-matching",
                    "input": [{"text": text}],
                },
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()
            return data["data"][0]["embedding"]