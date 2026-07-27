# 🏠 생활반응 인공지능 시스템  

## 📌 서비스 개요  
**생활반응 인공지능 시스템**은 독거노인과 같은 1인 가구의 전기·수도 사용 데이터를 분석하여  
생활 패턴의 이상 징후를 조기에 감지하고, 보호자 및 관리자가 신속하게 대응할 수 있도록 돕는 서비스입니다.  

---

## 🚀 주요 기능  
- **사용자 관리**  
  - 회원가입 / 로그인, 보호자 정보 등록 및 관리  
- **사용량 조회**  
  - 세대별 전기/수도 사용량 조회 (연도/월별 필터링)  
  - 표와 그래프로 시각화  
- **이상 감지 및 알림**  
  - 평균 사용량 기반 분석으로 정상/경고/위험 판별  
  - 메인 대시보드에서 위험/경고 가구 수 확인 가능  
- **공지사항 & 보호자 연락망**  
  - 관리자 → 사용자 공지사항 전달  
  - 긴급 시 보호자 연락망 활용  

---

## 🛠 기술 스택  
**Frontend**  
- HTML, CSS, JavaScript  
- Fetch API로 백엔드와 통신  

**Backend**  
- Node.js (Express)  
- RESTful API 서버  
- express-session + MongoDB 기반 인증 관리  

**Database**  
- MongoDB (사용량 데이터, 사용자/공지/연락망 관리)  

**Data 분석 로직**  
- 평균 사용량 대비 **30% 이상 초과 → 🚨 위험**  
- 평균 사용량 대비 **30% 이상 감소 → ⚠️ 경고**  
- 나머지 → ✅ 정상  

---

## 📁 Project Structure

```text
Life-Responsive-AI/
├── client/                 # 프론트엔드 (HTML, CSS, JS)
│   ├── static/
│   │   ├── css/
│   │   ├── js/
│   │   └── images/
│   └── *.html
├── server/                 # 백엔드 (Node.js, Express)
│   ├── controllers/        # 비즈니스 로직
│   ├── routes/             # API 라우트
│   ├── db/                 # MongoDB 연결 모듈
│   └── server.js
└── data/                   # CSV 데이터 (import용)


---

## ⚙️ 실행 방법  

### 1. 저장소 클론
```bash
git clone https://github.com/사용자명/Life-Responsive-AI.git
cd Life-Responsive-AI/server
2. 의존성 설치
bash
코드 복사
npm install
3. MongoDB에 데이터 import
bash
코드 복사
mongoimport --db crud_app --collection usage_data --type csv --headerline --file ../data/data.csv
4. 서버 실행
bash
코드 복사
node server.js
서버 주소: http://localhost:5002

프론트엔드: client/static 폴더의 HTML 파일 실행
