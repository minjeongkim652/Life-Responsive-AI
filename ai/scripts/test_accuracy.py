# ==============================================
# 🔹 test_accuracy.py — 과거 예측 기록 생성 (빈 날짜 자동 채움 + 최소 7일 확장)
# ==============================================
import os
import pandas as pd
import numpy as np
from tensorflow.keras.models import load_model
import joblib
from datetime import datetime

# ==============================================
# ⚙️ 경로 설정
# ==============================================
BASE_DIR = os.path.normpath(r"C:\Users\user\Desktop\backup2\ai")
MODEL_DIR = os.path.join(BASE_DIR, "models")
DATA_DIR = os.path.join(BASE_DIR, "data", "october")
RESULT_DIR = os.path.join(BASE_DIR, "data", "results", "history")

os.makedirs(RESULT_DIR, exist_ok=True)
LOOKBACK = 15  # 학습 시 사용한 시퀀스 길이

# ==============================================
# 🔍 모델 / 스케일러 탐색 함수
# ==============================================
def find_matching_model(base_name):
    """models 폴더 내에서 해당 세대 이름이 포함된 h5/pkl 파일 찾기"""
    h5_file, pkl_file = None, None
    for f in os.listdir(MODEL_DIR):
        if base_name in f and f.endswith(".h5"):
            h5_file = os.path.join(MODEL_DIR, f)
        elif base_name in f and f.endswith(".pkl"):
            pkl_file = os.path.join(MODEL_DIR, f)
    return h5_file, pkl_file

# ==============================================
# 🔹 예측 + 실제값 비교 함수
# ==============================================
def evaluate_house(file):
    try:
        # ⚠️ 수도 데이터는 제외
        if "water" in file.lower():
            return None

        base_name = file.replace(".csv", "")
        file_path = os.path.join(DATA_DIR, file)

        # 모델과 스케일러 파일 찾기
        model_path, scaler_path = find_matching_model(base_name)
        if not model_path or not scaler_path:
            print(f"⚠️ {base_name}: 모델 또는 스케일러 없음 (건너뜀)")
            return None

        # CSV 불러오기
        df = pd.read_csv(file_path, encoding="utf-8-sig")

        if "날짜" not in df.columns or "사용량" not in df.columns:
            print(f"⚠️ {base_name}: 날짜/사용량 컬럼 없음 (건너뜀)")
            return None

        # ==============================================
        # 🔸 1️⃣ 날짜 누락 자동 채우기 + 값 보간
        # ==============================================
        df["날짜"] = pd.to_datetime(df["날짜"])
        all_dates = pd.date_range(start=df["날짜"].min(), end=df["날짜"].max(), freq="D")
        df = df.set_index("날짜").reindex(all_dates)
        df["사용량"] = df["사용량"].interpolate(method="linear")  # 중간값 선형보간
        df["사용량"].fillna(method="ffill", inplace=True)  # 맨 앞/뒤 보정
        df.reset_index(inplace=True)
        df.rename(columns={"index": "날짜"}, inplace=True)

        # ==============================================
        # 🔸 2️⃣ 데이터가 너무 짧으면 최소 7일 구간 확보 (앞뒤 확장)
        # ==============================================
        if (df["날짜"].max() - df["날짜"].min()).days < 7:
            start = df["날짜"].min() - pd.Timedelta(days=3)
            end = df["날짜"].max() + pd.Timedelta(days=3)
            all_dates = pd.date_range(start=start, end=end, freq="D")
            df = df.set_index("날짜").reindex(all_dates)
            df["사용량"] = df["사용량"].interpolate(method="linear")
            df["사용량"].fillna(method="ffill", inplace=True)
            df.reset_index(inplace=True)
            df.rename(columns={"index": "날짜"}, inplace=True)
            print(f"📈 {base_name}: 데이터가 짧아서 자동 확장됨 ({start.date()} ~ {end.date()})")

        # ==============================================
        # 🔸 3️⃣ 모델 예측 준비
        # ==============================================
        values = df["사용량"].astype(float).values.reshape(-1, 1)
        dates = pd.to_datetime(df["날짜"])

        # 모델과 스케일러 로드
        with open(scaler_path, "rb") as sf:
            scaler = joblib.load(sf)
        model = load_model(model_path)

        # 스케일링
        scaled = scaler.transform(values)

        preds, actuals, all_dates_list = [], [], []

        # ==============================================
        # 🔸 4️⃣ 예측 반복 (짧은 데이터도 예측 가능하게)
        # ==============================================
        start_idx = LOOKBACK if len(scaled) > LOOKBACK else 1
        for i in range(start_idx, len(scaled)):
            X = scaled[i-LOOKBACK:i].reshape(1, LOOKBACK, 1)
            y_pred_scaled = model.predict(X, verbose=0)
            y_pred = scaler.inverse_transform(y_pred_scaled)[0][0]
            y_true = values[i][0]
            preds.append(round(y_pred, 2))
            actuals.append(round(y_true, 2))
            all_dates_list.append(dates.iloc[i].strftime("%Y-%m-%d"))

        # ==============================================
        # 🔸 5️⃣ 결과 정리 + 상태 계산
        # ==============================================
        result_df = pd.DataFrame({
            "세대": [base_name]*len(preds),
            "날짜": all_dates_list,
            "예측값": preds,
            "실제값": actuals
        })
        result_df["차이"] = abs(result_df["예측값"] - result_df["실제값"])
        result_df["상태"] = result_df.apply(
            lambda x: "🚨 위험" if (x["실제값"] < x["예측값"] * 0.7)
            else ("⚠️ 경고" if x["실제값"] < x["예측값"] * 0.85 else "✅ 정상"),
            axis=1
        )

        # ==============================================
        # 🔸 6️⃣ CSV 저장
        # ==============================================
        dong, ho, _ = base_name.split("_")
        save_path = os.path.join(RESULT_DIR, f"{dong}_{ho}_electricity_history.csv")
        result_df.to_csv(save_path, index=False, encoding="utf-8-sig")

        print(f"✅ {base_name} 완료 → {len(result_df)}행 저장 ({save_path})")
        return result_df

    except Exception as e:
        print(f"❌ {file} 처리 중 오류: {e}")
        return None

# ==============================================
# 🔹 전체 실행 (폴더 내 모든 세대 CSV 반복)
# ==============================================
if __name__ == "__main__":
    print("⚡ 과거 예측 데이터 생성 시작...\n")
    all_results = []

    for file in os.listdir(DATA_DIR):
        if file.endswith(".csv") and "electricity" in file.lower():
            res = evaluate_house(file)
            if res is not None:
                all_results.append(res)

    if all_results:
        merged = pd.concat(all_results, ignore_index=True)
        print("\n✅ 전체 완료. 저장 위치:", RESULT_DIR)
        print(f"총 {len(merged)}개 데이터 생성 완료.")
    else:
        print("⚠️ 처리된 데이터 없음.")
