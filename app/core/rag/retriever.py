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
            INSERT INTO conversation_vectors (user_id, conversation_id, embedding) VALUES (:user_id, :conversation_id, :embedding)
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
            limit: int = 3
    ) -> list[str] :
        embeddings = await Embedder.embed(query)  # 쿼리를 벡터(숫자배열)로 변환
        embeddings_str = "[" + ",".join(map(str, embeddings)) + "]"  # 벡터를 SQL에서 사용할 수 있게 문자열로 변환
        # [0.123 , -0.456, 0.789]

        # cv.embedding <=> CAST(:embedding AS vector) -> 벡터간의 거리 계산 해서 유사도를 계산해서 가장 가까운것 3개 가져온다
        result = await self.db.execute(
            text("""
            SELECT c.encrtpted_content FROM conversation_vectors cv JOIN conversation c ON cv.conversation_id = c.id
                WHERE cv.user_id = :user_id ORDER BY cv.embedding <=> CAST(:embedding AS vector) LIMIT :limit
            """),
            {"user_id": user_id,"embedding":embeddings_str, "limit": limit}
        )
        result_search_similar = []
        for i in result.fetchall() :
            result_search_similar.append(i[0])
        return result_search_similar