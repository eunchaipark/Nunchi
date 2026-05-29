### *Personal **Project***

---

## ***Nunchi(눈치)***

> 일기·대화 감정 분석 및 보호자 전달
> 

*2026.05.11 ~ 2026.05.28* 

- 프로젝트 개요 및 목적
    
    ### 1. 프로젝트 한 줄 정의
    
    > 사용자가 매일 작성, 녹음하는 일기를 AI가 분석해,
    가족과의 연결 고리를 만들고 소중한 기억을 영원히 보존하는 플랫폼
    > 
    
    ---
    
    ### 2. 문제 정의 - 왜 필요한가?
    
    > 현대 사회에서는 매년 우울증 환자가 증가하고 있으며, 그 주요 원인 중 하나로 가족 간의 갈등과 소통 부족이 지적됩니다. 이러한 문제는 우울증을 더욱 악화시키고, 반대로 우울증을 겪는 개인이 가족 관계를 어렵게 만들어 결국 악순환의 구조를 형성하게 됩니다.
    > 
    > 
    > ### 진짜 문제
    > 
    > - 가족 구성원의 일상이 기록되지 않고 사라진다
    > - 가족은 구성원이 어떤 하루를 보냈는지 무슨 생각을 하는지 모른다
    > - 가족간의 대화 감소로 가족이 어떤 감정 상태인지 모른다
    > 
    > ### 해결하려는 것
    > 
    > 의료적 판단이나 우울증 진단이 아닌 **가족구성원들 사이의 끊어진 일상의 연결**을 복원하는 것
    > 
    
    ---
    
    ### 
    
- AI PIPLINE & 보안구조 설계
    
    
    
    <img width="1431" height="330" alt="AI파이프라인" src="https://github.com/user-attachments/assets/77999518-3c3c-4680-9253-f78d6bff8b97" />
    <img width="941" height="231" alt="보안구조" src="https://github.com/user-attachments/assets/f8d76803-ea81-437f-8ba8-3ddbedb1ba8d" />



    
- 아키텍처 구조 설계
    
    <img width="1820" height="991" alt="아키텍처 구조" src="https://github.com/user-attachments/assets/4da760d3-13f2-4516-9de9-f902fe0c21b7" />

    

### *Member*

---

박은채  : qkrdmsco578198@gmail.com



### *PPT*

---

https://canva.link/wypqv68xrpb2oun

### *Result*

---



https://github.com/user-attachments/assets/fb21bc41-cb90-4641-aa19-93530e7afe69



회원가입 & 로그인

- **회원가입**
    - 이메일 입력 후 중복 확인 → 인증번호 발송 → 6자리 코드 입력의 3단계 검증 절차
    - 이메일 인증 완료 전 회원가입 버튼 비활성화 처리
        - 단, 프론트 버튼 비활성화만으로는 API 직접 호출 공격에 취약할 수 있어 백엔드 Service 레이어에서 `email_verifications` 테이블의 `verified` 상태를 반드시 검증 후 회원 생성 → 우회 불가
- **로그인 & 보안**
    
    이중 토큰 구조
    
    - 로그인 → JWT 발급 (1시간) / PIN 입력 → PIN 토큰 발급 (15분)
    - JWT 탈취 시에도 PIN 토큰 없이는 대화 원문 복호화 불가
    - PIN 토큰은 브라우저 메모리에만 저장 → 새로고침 시 재입력 강제, 타인의 브라우저 접근 시 열람 불가
    
    AES-256 암호화
    
    - PIN 기반 100,000번 변환으로 암호화 키 생성 → DB 유출 시에도 PIN 없이 복호화 불가
    - 서버에는 암호문만 저장 → 서버 관리자도 대화 원문 열람 불가
    
    PIN 토큰 만료 처리
    
    - 만료 시 전체 로그아웃 대신 재입력 팝업만 표시 → 대화 흐름 유지
    - JWT 만료 / PIN 만료를 서버에서 구분 전송 → axios interceptor에서 분기 처리
    

---



https://github.com/user-attachments/assets/4a7d2be2-a83c-4930-b9ec-d2616a2deada



**AI대화 및 AI 감정분석**

- 메인 페이지 감정 인사이트
    - 오늘 감정 상태를 위험도 점수와 함께 안정 / 주의 / 위험 3단계로 표시
    - 가장 최근 대화한 날과 오늘을 자동 비교하여 감정 지표별 증감(+/-)을 실시간 표시
    - 이번 주 요약 카드: 평균 위험도, 가장 힘든 날, 주요 감정, 대화한 날 수를 자동 집계
- AI 대화
    - 텍스트 또는 음성(STT) 중 선택하여 AI와 대화 가능
    - 모달을 열면 오늘 대화한 내역을 자동으로 불러와 대화 흐름을 이어서 진행 가능
    - **멀티턴 맥락 유지**: 슬라이딩 윈도우(최근 5턴)와 RAG(유사 과거 대화 최대 2개)를 결합하여 단기 기억과 장기 기억을 동시에 유지
        - 슬라이딩 윈도우만 사용 시 윈도우 크기를 늘릴수록 토큰 비용 급증 문제 → RAG 도입으로 해결
        - 새 입력과 코사인 유사도 0.7 이상인 과거 대화만 선택적으로 참조 → 관련 없는 맥락 오염 방지
    - **문맥을 고려한 맞춤법 교정**: 방언이나 오타가 있어도 문맥을 파악해 교정한 뒤 AI가 응답. 원문과 교정본을 함께 저장하여 기록 페이지에서 둘 다 확인 가능
    - **1회 API 호출 전략**: 대화 응답 생성 + 맞춤법 교정 + 감정 점수 추출을 API 1번 호출로 동시 처리하여 비용 절감
- 감정 분석
    - 대화 1건마다 6개 감정 지표(외로움 · 불안 · 우울 · 활력 · 유대감 · 희망)를 자동 측정
    - 부정 지표(외로움/불안/우울)와 긍정 지표(활력/유대감/희망)를 함께 측정하여 무감각/무기력 상태도 감지 가능
    - 당일 대화 누적 평균으로 오늘의 감정 점수를 실시간 반영
    - 위험도 7.0 이상 시 보호자에게 이메일 자동 발송
    - 감정 데이터는 평문으로 별도 저장 → PIN 없이 보호자도 감정 점수 열람 가능 (대화 원문과 분리 설계)

---



https://github.com/user-attachments/assets/6f3759d5-6469-49bb-a8e5-0f9708847a24



**기록 페이지** 

- 대화 기록
    - 이전 대화 내용을 PIN 복호화 과정을 거쳐 열람 가능
    - 음성 입력 시 오타/방언을 LLM이 자동 교정하여 원문과 교정본을 함께 저장, 교정본을 기반으로 문맥 이해 및 RAG 임베딩에 활용
- 감정 그래프
    - 감정 데이터는 평문으로 별도 저장하여 PIN 없이도 열람 가능 (대화 원문과 분리 설계)
    - 단일 날짜 선택 시 6개 감정 지표를 레이더 차트로 시각화, 날짜 범위 선택 시 긍정 · 부정 · 위험도 3개 선으로 추이 확인 가능

---



https://github.com/user-attachments/assets/833badb6-b10d-46dc-af88-04e7e9b0121e



**내정보 페이지 & 보호자 연결**

- 회원 정보
    - 현재 플랜 (무료 / 베이직 / 프리미엄) 및 오늘 남은 텍스트 횟수 · 음성 시간 실시간 표시
    - 플랜별 사용량 제한은 프론트가 아닌 백엔드에서 처리 → 프론트 조작으로 우회 불가
    - `(user_id, date)` 복합 PK로 날짜가 바뀌면 자동으로 새 row 생성 → 별도 초기화 로직 불필요
    - 비밀번호 변경 · 로그아웃 · 회원탈퇴 기능 제공
    - 카카오 로그인 계정은 비밀번호 변경 불가 처리
- 보호자 연결 관리
    - 8자리 랜덤 코드를 생성하여 보호자에게 전달, 보호자가 코드 입력 시 연결 완료
    - 연결 코드는 24시간 유효, 만료 후 재생성 필요 / 재생성 시 기존 코드 자동 삭제
    - 보호자는 감정 점수만 열람 가능, 대화 원문 접근은 API 레벨에서 차단 (`can_view_content` 항상 false)
    - 위험도 7.0 이상 시 연결된 보호자 전원에게 이메일 자동 발송
    - 보호자 입장에서는 담당 노인 목록 확인 및 감정 그래프 조회 가능 → 별도 페이지 없이 기록 페이지 재사용 (`/record?userId=`)


### ***Challenges, Solutions, Lessons***

---

- 슬라이딩 윈도우만으로는 부족했던 멀티턴 맥락 유지
    
    **어려운점** : 
    
    처음에는 최근 5턴을 컨텍스트로 전달하는 슬라이딩 윈도우만으로 멀티턴 대화가 충분히 가능할 것이라 생각했다. 하지만 실제로 구현해보니 현재 대화의 흐름은 유지되지만 며칠전 나눈 대화를 전혀 참조를 하지 못했다. 그렇다고 윈도우 크기를 무작정 늘리면 토큰 수가 선형으로 증가해 API비용이 급증하고 응답 속도가 눈에 띄게 느려져 사용자 편의성이 크게 감소 할 것을 우려하게 되었다. 
    
    **극복방안** :
    
    pgvector 기반 RAG를 도입해 단기 기억과 장기 기억을 분리했다.  슬라이딩 윈도우는 최근 5턴으로 유지하되 새 입력과 코사인 유사도 0.7 이상인 과거 대화를 최대 2개만 선택적으로 추가하는 방식으로 설계했다. 관련 있는 과거 대화만 가져오기에 토큰의 부담을 덜면서 장기 맥락을 유지 할 수 있었다. 
    
    ```python
    BEFORE : 슬라이딩 윈도우 40턴 --> 토큰 8배 증가 , 응답 시간 1분 이상
    AFTER : 슬라이딩 윈도우 5턴 + RAG 2개 -> 토큰 최소화, 장기 매락 유지 , 응답 시간 30초 미만
    ```
    
    **얻은 점** :
    
     당면한 문제를 해결할 떄 기존 방식의 크기나 수를 늘리는 것보다 구조 자체를 바꿔보는 것을 고려하는것이 더 효율적인 경우도 있다는 것을 배우게 되었다. 물론 이는 개인프로젝트 이기에 가능한 부분임을 잊지 않으려 한다 . 팀원들과 협업하는 경우 팀원들의 코드와 협의를 통해서 구조를 바꿔야 함을 다시 한번 인지하려 했다. 또한 단기 기억과 장기억을 분리하는 아이디어는 인간의 기억 구조와도 유사한데 RAG를 처음 설계 해보는데 이런 인간의 기억구조와 유사한 설계가 실제로 가능함을 집적 구현하면서 확인했다.
    
- 개인정보 보호를 위한 다층 보안 설계
    
    **어려운점** :
    
    누군가의 일상 대화는 매우 민감한 개인정보이다. 단순히 로그인 인증만으로는 여러 공격 시나리오를 방어하기에는 무척이나 어려웠다.
    
    ```python
    시나리오 1. JWT 탈취 → 타인이 사용자인 척 API 호출 가능
    시나리오 2. DB 탈취 → 암호화 없으면 대화 원문 그대로 노출
    시나리오 3. 브라우저 접근 → localStorage에 민감 정보 저장 시 XSS 공격에 취약
    시나리오 4. 서버 내부자 → 관리자도 대화 열람 가능한 구조
    ```
    
    이러한 시나리오를 막으면서 실제 사용자가 불편함 없이 서비스를 사용할 수 있어야 했다.
    
    **극복방안** :
    
    각 공격 시나리오 별로 독립적인 방어 레이어 설계했다.
    
    ```python
    JWT (1시간) → 서비스 접근 인증
    PIN 토큰 (15분) → 대화 복호화 키, 메모리에만 저장
    AES-256 + PBKDF2 → 대화 원문 암호화, 키는 PIN에서 파생
    이중 저장 구조 → 원문 암호화 저장 / 벡터는 별도 저장
    ```
    
    PIN을 입력하면 이를 단순히 저장하는 게 아니라 PBKDF2 알고리즘으로 100,000번 변환해 암호화 열쇠를 만든다. 덕분에 DB가 통째로 유출되더라도 PIN을 모르면 대화 내용을 읽을 수 없고, 서버 관리자조차 열람이 불가능하다.
    PIN 토큰은 브라우저 메모리에만 저장했다. localStorage에 저장하면 브라우저를 통한 공격에 노출될 수 있기 때문이다. 새로고침하면 PIN을 다시 입력해야 하지만, 이 불편함이 보안을 높이는 의도적인 설계다.
    PIN 토큰이 만료됐을 때 로그아웃시키면 사용자가 대화 도중 갑자기 튕기는 불편함이 생긴다. 이를 해결하기 위해 서버에서 PIN 만료와 로그인 만료를 다른 메시지로 구분해 전송하고, 프론트에서 PIN 만료일 때만 재입력 팝업을 띄워 로그아웃 없이 이어서 사용할 수 있게 했다.
    
    **얻은 점** : 
    
    보안은 하나의 수단으로 완성되지 않는다는 것을 다시 한번 인지했다.
    실제 사용자가 쓰게 되면 미처 생각하지 못한 취약점이 더 생길 수 있지만,
    사전에 인지한 공격 시나리오에 대해서는 최선을 다해 방어 수단을 마련하는 것이
    개발자의 역할이라는 것을 배웠다.
    또한 보안을 강화할수록 사용자 편의성이 떨어지는 상황이 반드시 생기는데,
    이 둘 사이의 균형점을 찾는 것 역시 개발자의 중요한 역할임을 깨달았다.




### *Core source code*

---

- RAG 구축 - 벡터 유사도 검색
    
    ```python
    # core/rag/retriever.py
    # pgvector 코사인 유사도 검색 (임계값 0.7 이상, 최대 2개)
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
    
    포인트 :
    
    - 슬라이딩 윈도우만으로는 오래된 맥락 참조 불가 → pgvector RAG 도입
    - 유사도 0.7 미만 대화는 제외 → 관련 없는 맥락 오염 방지
    - 최대 2개 제한 → 토큰 절약 + 응답 속도 유지
- 대화 및 일기 → (LLM)문법 수정 및 감정분석
    
    ```jsx
    # domains/chat/service.py
    # 교정 + 응답 + 감정점수를 1회 API 호출로 동시 추출
    SYSTEM_PROMPT = """
    반드시 아래 형식으로 응답하세요:
    
    [FIXED]
    (오타/방언 교정본)
    [/FIXED]
    
    [RESPONSE]
    (대화 응답)
    [/RESPONSE]
    
    [EMOTION_SCORE]
    {"loneliness": 0~10, "anxiety": 0~10, "depression": 0~10,
     "vitality": 0~10, "connection": 0~10, "hope": 0~10}
    [/EMOTION_SCORE]
    """
    
    @staticmethod
    def _parse_response(raw: str) -> tuple[str, str, dict]:
        fixed_match   = re.search(r'\[FIXED\](.*?)\[/FIXED\]', raw, re.DOTALL)
        response_match = re.search(r'\[RESPONSE\](.*?)\[/RESPONSE\]', raw, re.DOTALL)
        emotion_match  = re.search(r'\[EMOTION_SCORE\](.*?)\[/EMOTION_SCORE\]', raw, re.DOTALL)
    
        fixed_content  = fixed_match.group(1).strip() if fixed_match else ""
        ai_response    = response_match.group(1).strip() if response_match else raw.strip()
        emotion_scores = json.loads(emotion_match.group(1).strip()) if emotion_match else {}
    
        return ai_response, fixed_content, emotion_scores
    ```
    
    **포인트:**
    
    - 교정 / 응답 / 감정분석을 별도 API로 호출하면 비용 3배 → 1회 호출로 해결
    - 방언/오타 교정본은 별도 암호화 저장 → 기록 페이지에서 원문과 교정본 함께 표시
- ERD 설계 및 Postgre DB 구축
    
    <img width="1387" height="1063" alt="DB" src="https://github.com/user-attachments/assets/e9a3ce58-ec82-4575-aa08-5df18a78d79c" />

    
- AES-256 이중 암호화
    
    ```python
    # core/security.py
    def _get_key(pin: str) -> bytes:
        # PIN → PBKDF2로 32바이트 키 파생 (브루트포스 방어)
        return hashlib.pbkdf2_hmac(
            'sha256', pin.encode(), b'nunchi_salt', 100000, dklen=32
        )
    
    def encrypt(plain_text: str, pin: str) -> str:
        key = _get_key(pin)
        cipher = AES.new(key, AES.MODE_CBC)
        ct = cipher.encrypt(pad(plain_text.encode(), AES.block_size))
        return f"{base64.b64encode(cipher.iv).decode()}:{base64.b64encode(ct).decode()}"
    
    def decrypt(cipher_text: str, pin: str) -> str:
        key = _get_key(pin)
        iv, ct = cipher_text.split(':')
        cipher = AES.new(key, AES.MODE_CBC, base64.b64decode(iv))
        return unpad(cipher.decrypt(base64.b64decode(ct)), AES.block_size).decode()
    
    # PIN 토큰 — 15분 만료, 메모리에만 저장
    def create_pin_token(pin: str) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
        payload = {
            "pin": encrypt(pin, settings.JWT_SECRET_KEY[:32]),
            "exp": expire,
            "type": "pin"
        }
        return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm="HS256")
    ```
    
    **포인트:**
    
    - PIN → PBKDF2 100,000 반복으로 키 파생 → 브루트포스 공격 방어
    - JWT(1시간) + PIN 토큰(15분) 이중 구조 → JWT 탈취 시에도 대화 원문 보호
    - PIN 토큰은 메모리에만 저장 → 새로고침 시 재입력 강제
- 감정 위험도 알림
    
    ```jsx
    # domains/notification/service.py
    async def check_and_notify(self, user_id: int, overall_risk: float) -> None:
        # 위험도 7.0 미만이면 알림 없음
        if overall_risk < 7.0:
            return
    
        guardians = await self.repo.get_guardians_by_elder(user_id)
        if not guardians:
            return
    
        for guardian in guardians:
            if not guardian.email:
                continue
            success = self._send_email(guardian.email, user_id, overall_risk)
            if success:
                await self.repo.save_notification(
                    user_id=user_id,
                    guardian_id=guardian.id,
                    trigger_score=overall_risk,
                    channel="email",
                )
                
    # 감정 위험도 계산
    overall_risk = (부정평균 × 0.7) + ((10 - 긍정평균) × 0.3)
    # 부정: loneliness, anxiety, depression
    # 긍정: vitality, connection, hope
    ```
    
    **포인트:**
    
    - 대화 직후 즉시 위험도 체크 → 임계값(7.0) 초과 시 보호자 전원에게 자동 발송
    - 부정 지표 3개 + 긍정 지표 3개 → 무감각/무기력 상태도 감지 가능
- 음성 STT (Web Speech API)
    
    ```python
    // components/ChatModal.jsx
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = 'ko-KR'
    recognition.continuous = true      // 멈추지 않고 계속 인식
    recognition.interimResults = true  // 중간 결과도 실시간 표시
    
    recognition.onresult = (event) => {
        let finalTranscript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript
            }
        }
        if (finalTranscript) setTranscript(prev => prev + finalTranscript)
    }
    
    // 플랜별 남은 시간 실시간 체크
    timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        setVoiceSeconds(elapsed)
        if (elapsed >= remainingSeconds - 5) stopRecording()  // 5초 전 자동 종료
    }, 1000)
    ```
    
    **포인트:**
    
    - 브라우저 내장 Web Speech API → 별도 서버 불필요, 무료
    - 플랜별 음성 한도 (Free 2분) 실시간 체크 → 5초 전 자동 종료
    - 추후 Whisper API로 교체 시 방언/노인 발화 대응 가능
- 감정 시각화 - 날짜 유형별 분기
    
    ```python
    // components/EmotionChart.jsx
    
    // 날짜 범위 선택 → 선 그래프 (긍정 · 부정 · 위험도 추이)
    if (emotionRange && emotionRange.length > 0) {
        return (
            <LineChart data={emotionRange}>
                <Line dataKey="avg_overall_risk" name="위험도" stroke="#C0392B" strokeWidth={2}/>
                <Line dataKey="negative_score"   name="부정"   stroke="#8884d8" strokeWidth={1.5}/>
                <Line dataKey="positive_score"   name="긍정"   stroke="#27AE60" strokeWidth={1.5}/>
            </LineChart>
        )
    }
    
    // 단일 날짜 선택 → 레이더 차트 (6개 감정 지표)
    return (
        <RadarChart data={[
            { subject: '외로움', value: emotion.avg_loneliness },
            { subject: '불안',   value: emotion.avg_anxiety },
            { subject: '우울',   value: emotion.avg_depression },
            { subject: '활력',   value: emotion.avg_vitality },
            { subject: '유대감', value: emotion.avg_connection },
            { subject: '희망',   value: emotion.avg_hope },
        ]}>
            <Radar dataKey="value" stroke="#7D9BB5" fill="#7D9BB5" fillOpacity={0.35}/>
        </RadarChart>
    )
    
    # 날짜 범위 조회 시 긍정/부정 점수로 단순화 (DB 쿼리)
    SELECT
        DATE(recorded_at) as date,
        AVG(overall_risk) as avg_overall_risk,
        AVG((loneliness + anxiety + depression) / 3.0) as negative_score,
        AVG((vitality + connection + hope) / 3.0) as positive_score
    FROM emotion_logs
    WHERE user_id = :user_id
    GROUP BY DATE(recorded_at)
    ```
    
    **포인트:**
    
    - 단일 날짜: 6개 지표 레이더 차트 → 하루 감정 분포 한눈에 파악
    - 날짜 범위: 3개 선 그래프 → 7개 선을 3개로 단순화, 추이 가독성 향상
    - 감정 데이터는 평문 저장 → PIN 없이 보호자도 열람 가능 (대화 원문과 분리 설계)
