# 생활반응 AI · 포트폴리오 데모

전기 사용량의 시계열 변화를 바탕으로, 생활 패턴에서 벗어난 가구를 우선 확인하도록 돕는 웹 프로토타입입니다. 실제 가구·개인 데이터는 저장소에 포함하지 않았습니다. 대신 정상 사용·사용량 급감·급증 상황을 반영한 **결정론적 비식별 샘플 데이터**로 전체 흐름을 재현합니다.

> 이 프로젝트는 안전 판단이나 긴급 대응을 자동화하는 서비스가 아닙니다. 실제 도입에는 동의 기반의 장기 데이터, 현장 검증, 오탐 대응 절차가 필요합니다.

## 보여 주는 것

```text
샘플 사용량 생성 → 최근 7일 기준선 계산 → 이상 상태 판정 → CSV 결과 → Express API → 웹 대시보드
```

- 6개 비식별 가구 × 90일 전기 사용량을 생성합니다.
- 마지막 관측치를 직전 7일 평균과 비교합니다.
- 실제값이 기준선보다 30% 이상 낮으면 `위험`, 15~30% 낮으면 `경고`로 표시합니다.
- 결과·변화율·가구별 이력은 API와 화면에서 확인할 수 있습니다.

## 빠른 실행

### 1. AI 데모 결과 만들기

Python 3.10+ 환경에서 실행합니다.

```bash
cd ai
python scripts/generate_demo_data.py
python scripts/preprocess_demo_data.py
python scripts/run_demo.py
```

`generate_demo_data.py`는 정상·사용량 급감·급증·결측·0값 계량 오류 시나리오가 담긴 원천 데이터를 만듭니다. `preprocess_demo_data.py`는 결측/0값만 직전 7일 중앙값으로 보정하고, 실제 생활 이상(급감·급증)은 제거하지 않습니다. `ai/data/results/today_summary.csv`와 가구별 이력 CSV가 만들어집니다. 결과 이력은 `.gitignore`로 제외되어, 실제 운영 데이터를 실수로 커밋하지 않도록 했습니다. 저장소에는 화면을 바로 확인할 수 있도록 비식별 데모 요약 결과만 포함합니다.

### 1-1. LSTM 학습·평가 (선택)

합성 데이터로 LSTM을 실제 학습하고, 시간순 검증 구간의 MAE/MAPE를 출력합니다. macOS에서는 CPU 학습으로 실행합니다.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-ml.txt
python scripts/train_lstm_demo.py
python scripts/compare_models.py
python scripts/predict_lstm_demo.py
```

학습 모델과 스케일러는 `ai/models/`, 평가 결과는 `ai/data/results/lstm_evaluation.csv`에 생성되며 Git에는 포함되지 않습니다. `compare_models.py`는 LSTM과 7일 이동평균 기준선을 **동일한 시간순 검증 행**에서 비교해 MAE/MAPE와 시나리오별 LSTM 우세 비율을 출력합니다.

`predict_lstm_demo.py`는 LSTM의 예측값·실제값·변화율·판정 근거를 기존 Express API가 읽는 `today_summary.csv`와 가구별 이력 파일로 내보냅니다. 서버를 실행하면 `/api/predictions/today`와 이상 감지 화면에서 LSTM 결과를 확인할 수 있습니다.

### 원클릭 실행

LSTM 데모 전체 과정을 한 번에 재현하려면 프로젝트 루트에서 실행합니다.

```bash
ai/.venv/bin/python ai/scripts/run_pipeline.py
```

이 명령은 합성 데이터 생성, 결측/0값 보정, LSTM 학습·평가, 기준선 비교, 대시보드 예측 파일 생성을 순서대로 실행합니다.

로그인한 사용자는 이상 감지 화면에서 알림을 `미확인`, `연락 시도`, `정상 확인`, `오탐`으로 처리하고 메모를 남길 수 있습니다. 이 이력은 MongoDB의 `alertreviews` 컬렉션에 저장됩니다.

### 2. 웹 화면 실행

```bash
cd server
npm install
npm start
```

브라우저에서 `http://127.0.0.1:5002/anomaly_detection.html`을 엽니다. MongoDB 없이도 이상 탐지 결과 화면은 확인할 수 있습니다.

### 3. 회원가입·로그인용 MongoDB 연결 (선택)

MongoDB Atlas에서 무료 클러스터를 만든 뒤, `server/.env.example`을 `server/.env`로 복사합니다. Atlas의 연결 문자열을 `MONGO_URI`에 넣고 `SESSION_SECRET`은 긴 임의 문자열로 변경한 다음 서버를 다시 시작하세요. 연결 상태는 `http://127.0.0.1:5002/api/health`에서 확인할 수 있습니다.

## 모델 선택에 대한 메모

기존 구현의 가구별 LSTM 스크립트는 `ai/scripts/train_lstm_by_house.py`에 보존되어 있습니다. 그러나 공개 가능한 실제 학습 데이터와 검증셋이 없는 현재 상태에서 LSTM 정확도를 주장하는 것은 적절하지 않다고 판단했습니다. 그래서 포트폴리오 데모 경로는 누구나 실행·설명·검증할 수 있는 7일 이동평균 기준선으로 구성했습니다.

실데이터가 확보되면 다음을 진행합니다.

1. 시간순 train/validation/test 분리 및 가구별 기준선 성능 측정
2. 계절성·요일 효과를 포함한 모델과 LSTM/Prophet 등 후보 비교
3. 가구별 임계값 보정, 오탐·미탐 정의, 담당자 확인 절차 설계
4. 데이터 최소수집·보관 기간·접근권한 정책 적용

## 기술 구성

| 영역 | 사용 기술 |
| --- | --- |
| Demo data / detection | Python 표준 라이브러리 (추가 설치 없음) |
| Backend | Node.js, Express, CSV API |
| Database / auth (선택) | MongoDB, Mongoose, express-session, bcrypt |
| Frontend | HTML, CSS, Vanilla JavaScript, Chart.js |

## 포트폴리오 설명 예시

“민감한 실사용 데이터를 저장소에 포함하지 않고, 비식별 시나리오 데이터로 생성·판정·시각화 파이프라인을 재현했다. 데이터가 적은 환경에서 복잡한 모델의 성능을 과장하지 않기 위해 설명 가능한 기준선 모델을 먼저 구현했으며, 실데이터 확보 후 검증 가능한 모델 비교로 확장하도록 설계했다.”
