# Nunchi (눈치)

> AI가 독거노인의 감정을 눈치채고, 가족에게 닿는 서비스

AI 대화로 감정을 분석하고, 가족 간 소통으로 위험을 조기에 예방하는 독거노인 케어 서비스입니다.

<img width="1856" height="1036" alt="image" src="https://github.com/user-attachments/assets/58a188c7-c569-4a5f-89e4-a86c04ceb54d" />

| 항목 | 내용 |
|------|------|
| 개발 기간 | 2026.05 ~ 2026.06 |
| 개발 인원 | 1인 풀스택 |
| 핵심 기능 | AI 대화와 감정 분석, 감정 인사이트, 대화 기록 열람, 보호자 연결 |
| 주요 기술 | FastAPI, React, PostgreSQL(pgvector), Gemini, Jina AI, AES-256 |

---

## 프로젝트 소개

<img width="1866" height="1044" alt="image" src="https://github.com/user-attachments/assets/ae7bde00-e04b-4f8f-afde-bbe7c4feb427" />

### 왜 만들었나

> "혼자 사는 어르신이 며칠째 연락이 없다는 걸 가족이 뒤늦게 알았다."

고독사 문제는 단순히 외로움의 문제가 아닙니다. 주변에 아무도 없어서, 이상 징후를 아무도 몰라서 생기는 문제입니다. 복지사 1명이 수십 명의 노인을 담당하는 현실에서 매일 전화로 안부를 확인하는 것은 사실상 불가능합니다.

| 진짜 문제 | 해결 |
|------|------|
| 가족은 독거노인이 어떤 하루를 보냈는지, 어떤 감정 상태인지 모른다 | AI가 대화에서 감정을 분석해 보호자에게 전달 |
| 복지사 1명이 수십 명을 담당해 매일 전화 안부 확인이 현실적으로 불가능하다 | AI가 매일 대화하고 이상 징후만 복지사에게 알림 |
| 이상 징후를 뒤늦게 발견해 고독사로 이어지는 악순환 | 위험도 7.0 이상 시 보호자에게 이메일 자동 발송 |
| 대화 원문 개인정보 노출 우려 | AES-256 암호화 + PIN 이중 보안으로 원문 보호 |

---

## Challenges & Solutions

<img width="1853" height="1037" alt="image" src="https://github.com/user-attachments/assets/dbb31ad6-7187-4e9f-9acd-55979e4d058d" />

### 슬라이딩 윈도우만으로는 진짜 대화가 되지 않는다

| 단계 | 내용 |
|------|------|
| 문제 정의 | AI에게 최근 5번의 대화만 전달하는 방식으로 구현했더니, 오늘 나눈 대화는 기억하지만 며칠 전 나눈 대화는 전혀 기억하지 못했습니다. 그렇다고 더 많은 대화를 전달하면 비용이 크게 늘어나고 응답 속도가 1분 이상으로 느려지는 문제가 있었습니다. |
| 문제 해결 | 최근 5번의 대화는 그대로 전달하되, RAG를 도입하여 지금 질문과 관련된 오래된 대화만 골라서 추가로 전달하는 방식으로 바꿨습니다. 관련 있는 대화만 가져오기 때문에 비용은 줄이면서도 오래된 맥락을 유지할 수 있었습니다. |

```mermaid
flowchart LR
    U[사용자 발화] --> SW[최근 5턴: 슬라이딩 윈도우]
    U --> EMB[Jina 임베딩]
    EMB --> VS[(pgvector 유사도 검색)]
    VS -->|유사도 0.7 이상, 최대 2개| DEC[PIN으로 복호화]
    SW --> P[프롬프트 구성]
    DEC --> P
    P --> G[Gemini 1회 호출]
```

| 지표 | Before (슬라이딩 윈도우 40턴) | After (5턴 + RAG 2개) |
|------|------|------|
| 입력 토큰 | 약 1,460토큰 (실측 기반 추정) | 437토큰 (실측값) |
| 응답 시간 | 1분 이상 | 10~15초 |
| 토큰 절감률 | 기준 | **약 70% 절감** |
| 장기 맥락 유지 | 불가능 | 가능 |

```mermaid
xychart-beta
    title "대화 1회당 입력 토큰"
    x-axis ["슬라이딩 윈도우 40턴", "5턴 + RAG 2개"]
    y-axis "토큰" 0 --> 1600
    bar [1460, 437]
```

> 40턴 수치는 실측 턴당 평균 토큰(31토큰) 기반 예측값. 측정 도구: `response.usage_metadata.prompt_token_count`

---

## 주요 기능

### 1. 회원가입 & 로그인

<table>
  <tr>
    <td width="50%">
      <video src="https://github.com/user-attachments/assets/14b8e96f-c72c-4f0f-8787-19e42c167f9e" controls width="100%"></video>
    </td>
    <td width="50%">

* 이메일 입력 후 중복 확인 → 인증번호 발송 → 6자리 코드 입력의 3단계 검증 절차
* 프론트 버튼 비활성화만으로는 API 직접 호출 공격에 취약하므로, 백엔드 Service 레이어에서 `email_verifications` 테이블의 `verified` 상태를 반드시 검증 후 회원 생성
* 로그인 시 JWT 발급 (1시간), PIN 입력 시 PIN 토큰 발급 (15분)
* JWT 탈취 시에도 PIN 토큰 없이는 대화 원문 복호화 불가
* PIN 토큰은 브라우저 메모리에만 저장되어 새로고침 시 재입력 강제

  </td>
  </tr>
</table>

### 2. AI 대화 및 감정 분석

<table>
  <tr>
    <td width="50%">
      <video src="https://github.com/user-attachments/assets/07dafde5-1e12-4ea3-b519-ce358e6f5149" controls width="100%"></video>
    </td>
    <td width="50%">

* 텍스트 또는 음성(STT) 중 선택하여 AI와 대화 가능
* **멀티턴 맥락 유지**: 슬라이딩 윈도우(최근 5턴) + RAG(유사 과거 대화 최대 2개) 결합
* **1회 API 호출 전략**: 대화 응답 + 맞춤법 교정 + 감정 점수 추출을 1번 호출로 동시 처리
* 대화 1건마다 6개 감정 지표(외로움 · 불안 · 우울 · 활력 · 유대감 · 희망) 자동 측정
* 위험도 7.0 이상 시 보호자에게 이메일 자동 발송

  </td>
  </tr>
</table>

### 3. 메인 페이지 감정 인사이트

<table>
  <tr>
    <td width="50%">
      <video src="https://github.com/user-attachments/assets/ac886740-3ae7-4bdb-a849-d2c52b57c3c0" controls width="100%"></video>
    </td>
    <td width="50%">

* 오늘 감정 상태를 안정 / 주의 / 위험 3단계로 표시
* 가장 최근 대화한 날과 오늘을 자동 비교하여 감정 지표별 증감 실시간 표시
* 이번 주 요약 카드: 평균 위험도, 가장 힘든 날, 주요 감정, 대화한 날 수 자동 집계

  </td>
  </tr>
</table>

### 4. 기록 페이지

<table>
  <tr>
    <td width="50%">
      <video src="https://github.com/user-attachments/assets/f3b8f7cf-8bf6-4496-b09c-a768769b194b" controls width="100%"></video>
    </td>
    <td width="50%">

* 이전 대화 내용을 PIN 복호화 과정을 거쳐 열람 가능
* 단일 날짜 선택 시 6개 감정 지표를 레이더 차트로 시각화
* 날짜 범위 선택 시 긍정 · 부정 · 위험도 3개 선으로 추이 확인

  </td>
  </tr>
</table>

### 5. 보호자 연결 관리

<table>
  <tr>
    <td width="50%">
      <video src="https://github.com/user-attachments/assets/2a485829-259a-4756-a24e-2aea71e7e2b6" controls width="100%"></video>
    </td>
    <td width="50%">

* 8자리 랜덤 코드로 보호자 연결 (24시간 유효)
* 보호자는 감정 점수만 열람 가능, 대화 원문 접근은 API 레벨에서 차단 (`can_view_content` 항상 false)
* 별도 페이지 없이 기록 페이지 재사용 (`/record?userId=`)

  </td>
  </tr>
</table>

---

## 시스템 아키텍처 & AI 파이프라인

<img width="1851" height="1040" alt="image" src="https://github.com/user-attachments/assets/a481842f-f249-4737-9d46-fbdb3d3269ae" />

<img width="812" height="275" alt="image" src="https://github.com/user-attachments/assets/17a7bd6c-99a6-47eb-92b6-12da90c1af7d" />

```mermaid
sequenceDiagram
    participant U as 사용자
    participant API as FastAPI
    participant RAG as RAG Retriever
    participant AI as Gemini
    participant DB as PostgreSQL
    participant G as 보호자

    U->>API: 메시지 (텍스트 또는 음성)
    API->>RAG: 유사 과거 대화 검색
    RAG->>DB: pgvector 유사도 검색 (최대 2개)
    DB-->>API: 암호문
    API->>API: PIN으로 복호화
    API->>AI: 최근 5턴 + 과거 대화 2개 (1회 호출)
    AI-->>API: 응답 + 맞춤법 교정 + 감정 점수
    API->>DB: AES-256 암호화 후 저장
    API-->>U: AI 응답
    alt 위험도 7.0 이상
        API->>G: 이메일 알림
    end
```

### 도메인 구조 (DDD)

```mermaid
flowchart LR
    core["core: ai_client, security, database, rag"]
    subgraph domains["domains: 도메인별 독립 동작"]
        auth
        user
        chat
        emotion
        usage
        notification
    end
    core --> domains
```

---

## 왜 이 기술들을 선택했나

| 기술 | 선택 이유 |
|------|------|
| pgvector | 별도 벡터 DB(Faiss, Pinecone) 없이 PostgreSQL 확장만 추가. 인프라 단순화 + 소규모 프로젝트에 충분한 성능 |
| Jina AI (jina-embeddings-v3) | 무료 1000만 토큰 제공, 한국어 특화 모델. 노인 발화의 방언/오타에도 의미 유사도 검색 가능 |
| Basic RAG (슬라이딩 윈도우 결합) | Agent RAG는 응답 속도가 느려 노인 UX에 부적합. Hybrid RAG는 키워드보다 의미 유사도가 노인 발화에 더 적합. 빠른 응답 속도 + 단순한 구조 + 개인 대화 기반 장기 기억, 세 가지를 동시에 만족 |
| AES-256 + PBKDF2 | PIN 기반 100,000번 반복으로 키 파생. DB 유출 시에도 PIN 없이 복호화 불가. 서버 관리자조차 원문 열람 불가한 Zero Trust 구조 |
| DDD 아키텍처 | 도메인별 책임과 경계를 명확히 분리 (auth / user / chat / emotion / usage / notification). 각 도메인이 독립적으로 동작하여 확장 용이 |

---

## 트러블슈팅

| 이슈 | 문제 | 원인 | 해결 |
|------|------|------|------|
| RAG 컨텍스트에 암호문 그대로 전달 | RAG를 붙였는데도 AI가 이전 대화 맥락을 전혀 못 읽음 | 암호화된 텍스트를 복호화 없이 AI에 전달 | PIN으로 복호화 후 AI 컨텍스트에 전달 |
| PIN 토큰 만료 시 전체 로그아웃 | PIN 15분 만료 후 갑자기 로그인 페이지로 이동 | axios interceptor에서 401을 모두 로그아웃으로 처리 | `detail="PIN_EXPIRED"`로 JWT 만료와 PIN 만료 구분, 재입력 팝업 표시 |
| UTC/KST 날짜 불일치 | 오늘 대화가 "어제 날짜"로 필터링됨 | DB에 UTC 저장, 한국(UTC+9)과 9시간 차이 | `created_at + 'Z'` + `timeZone: 'Asia/Seoul'` 변환 |

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| Language | Python 3.11, JavaScript |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic 2.0 |
| Frontend | React 18, Zustand, Recharts, axios |
| Database | PostgreSQL 16, pgvector |
| AI / ML | Gemini 2.5 Flash Lite, Jina AI (jina-embeddings-v3) |
| Security | JWT, AES-256 CBC, PBKDF2, bcrypt |
| Infra | Docker Compose, nginx |
| Library | React Router, Web Speech API, Gmail SMTP |

---

## 핵심 코드

### RAG: 벡터 유사도 검색

```python
# core/rag/retriever.py
result = await self.db.execute(
    text("""
        SELECT c.encrypted_content,
               1 - (cv.embedding <=> CAST(:embedding AS vector)) AS similarity
        FROM conversation_vectors cv
        JOIN conversations c ON cv.conversation_id = c.id
        WHERE cv.user_id = :user_id
        AND 1 - (cv.embedding <=> CAST(:embedding AS vector)) >= 0.7
        ORDER BY cv.embedding <=> CAST(:embedding AS vector)
        LIMIT 2
    """),
    {"user_id": user_id, "embedding": embedding_str}
)
```

> 과거 대화 중 현재 입력과 의미가 비슷한 것만 골라 AI에 전달함으로써, 비용 증가 없이 장기 맥락을 유지한다.

### AES-256 암호화

```python
# core/security.py
def _get_key(pin: str) -> bytes:
    return hashlib.pbkdf2_hmac(
        'sha256', pin.encode(), b'nunchi_salt', 100000, dklen=32
    )

def encrypt(plain_text: str, pin: str) -> str:
    key = _get_key(pin)
    cipher = AES.new(key, AES.MODE_CBC)
    ct = cipher.encrypt(pad(plain_text.encode(), AES.block_size))
    return f"{base64.b64encode(cipher.iv).decode()}:{base64.b64encode(ct).decode()}"

def create_pin_token(pin: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    payload = {
        "pin": encrypt(pin, settings.JWT_SECRET_KEY[:32]),
        "exp": expire,
        "type": "pin"
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm="HS256")
```

### AI 단일 호출 전략

```python
# domains/chat/service.py
@staticmethod
def _parse_response(raw: str) -> tuple[str, str, dict]:
    fixed_match    = re.search(r'\[FIXED\](.*?)\[/FIXED\]', raw, re.DOTALL)
    response_match = re.search(r'\[RESPONSE\](.*?)\[/RESPONSE\]', raw, re.DOTALL)
    emotion_match  = re.search(r'\[EMOTION_SCORE\](.*?)\[/EMOTION_SCORE\]', raw, re.DOTALL)

    fixed_content  = fixed_match.group(1).strip() if fixed_match else ""
    ai_response    = response_match.group(1).strip() if response_match else raw.strip()
    emotion_scores = json.loads(emotion_match.group(1).strip()) if emotion_match else {}

    return ai_response, fixed_content, emotion_scores
```

> 교정 + 응답 + 감정분석을 별도 API로 호출하면 비용이 3배가 되므로 1회 호출로 해결

---

## 실행 방법

### 사전 요구사항

| 항목 | 내용 |
|------|------|
| Docker Desktop | 컨테이너 실행 |
| `.env` 파일 | 아래 환경변수 설정 |

### 1. 저장소 클론

```bash
git clone https://github.com/eunchaipark/Nunchi.git
cd Nunchi
```

### 2. 환경변수 설정

```bash
cp .env.example .env
```

```env
DATABASE_URL=postgresql+asyncpg://postgres:password@db:5432/nunchi
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_key
JINA_API_KEY=your_jina_key
JWT_SECRET_KEY=your_secret_key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```

### 3. 실행

```bash
docker-compose up --build
```

### 4. 서비스 접속

| 서비스 | URL |
|--------|-----|
| 프론트엔드 | http://localhost:3000 |
| API 문서 (Swagger) | http://localhost:8000/docs |

---

## 향후 발전 방안

| 항목 | 내용 |
|------|------|
| AI 모델 | Gemini → Claude API 전환 (한국어 품질 향상) |
| STT | Web Speech API → Whisper API (방언/노인 발화 대응) |
| RAG 개선 | 1턴 = 1청크 → 문장 단위 분리 + 배치 임베딩 |
| 접근성 | 웹 UI → 카카오톡 채널 연동 |
| 알림 | Gmail → 카카오 알림톡 / SMS |
| 수익화 | 지자체/복지관 B2G 대량 구독 모델 |

---

## 프로젝트 구조

```
Nunchi/
├── app/
│   ├── main.py
│   ├── config/settings.py
│   ├── core/
│   │   ├── ai_client.py
│   │   ├── security.py
│   │   ├── database.py
│   │   └── rag/
│   │       ├── embedder.py
│   │       └── retriever.py
│   └── domains/
│       ├── auth/
│       ├── user/
│       ├── chat/
│       ├── emotion/
│       ├── usage/
│       └── notification/
├── frontend/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── api/
│       └── store/
├── sql/init.sql
├── docker-compose.yml
├── Dockerfile
└── requirements.txt
```
