from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.rag.embedder import Embedder


class Retriever:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def save_embedding(
            self,
            user_id: int,
            conversation_id: int,
            content: str
    ) -> None:
        embedding = await Embedder.embed(content)
        embedding_str = "[" + ",".join(map(str, embedding)) + "]"
        await self.db.execute(
            text("""
                 INSERT INTO conversation_vectors (user_id, conversation_id, embedding)
                 VALUES (:user_id, :conversation_id, :embedding)
                 """),
            {
                "user_id": user_id,
                "conversation_id": conversation_id,
                "embedding": embedding_str
            }
        )

    async def search_similar(
            self,
            user_id: int,
            query: str,
            limit: int = 1,
            threshold: float = 0.8  # 유사도 임계값 (0~1, 높을수록 엄격)
    ) -> list[str]:
        embedding = await Embedder.embed(query)
        embedding_str = "[" + ",".join(map(str, embedding)) + "]"

        result = await self.db.execute(
            text("""
                 SELECT c.encrypted_content,
                        1 - (cv.embedding <=> CAST(:embedding AS vector)) AS similarity
                 FROM conversation_vectors cv
                          JOIN conversations c ON cv.conversation_id = c.id
                 WHERE cv.user_id = :user_id
                   AND 1 - (cv.embedding <=> CAST(:embedding AS vector)) >= :threshold
                 ORDER BY cv.embedding <=> CAST(:embedding AS vector)
                LIMIT :limit
                 """),
            {
                "user_id": user_id,
                "embedding": embedding_str,
                "limit": limit,
                "threshold": threshold,
            }
        )
        return [row[0] for row in result.fetchall()]
