# # ==============================================
# # 🔹 predict.py — 고독사 방지용 (2025.10.17 수정완)
# # ==============================================
# import os
# import pandas as pd
# import numpy as np
# from tensorflow.keras.models import load_model
# import joblib
# from datetime import datetime

# # ==============================================
# # 🔹 경로 설정
# # ==============================================
# BASE_DIR = os.path.normpath(r"C:\Users\user\Desktop\backup2\ai")
# MODEL_DIR = os.path.join(BASE_DIR, "models")
# DATA_DIR = os.path.join(BASE_DIR, "data", "october")
# RESULT_DIR = os.path.join(BASE_DIR, "data", "results")

# os.makedirs(RESULT_DIR, exist_ok=True)
# today = datetime.now().strftime("%Y-%m-%d")

# # 학습 시와 동일한 시퀀스 길이로 맞추기
# LOOKBACK = 15

# # ==============================================
# # 🔹 모델 / 스케일러 자동 탐색
# # ==============================================
# def find_matching_model(base_name):
#     """models 폴더 내에서 base_name이 포함된 모델(.h5)과 스케일러(.pkl)을 자동 탐색"""
#     h5_file, pkl_file = None, None
#     for f in os.listdir(MODEL_DIR):
#         f_path = os.path.join(MODEL_DIR, f)
#         if base_name in f and f.endswith(".h5"):
#             h5_file = f_path
#         elif base_name in f and f.endswith(".pkl"):
#             pkl_file = f_path
#     return h5_file, pkl_file

# # ==============================================
# # 🔹 예측 함수
# # ==============================================
# def predict_for_house(file):
#     try:
#         # 예: file = "101_101_electricity.csv"
#         if "water" in file.lower():
#             return None  # 수도 데이터는 건너뜀

#         base_name = file.replace(".csv", "")
#         file_path = os.path.join(DATA_DIR, file)

#         # 모델 / 스케일러 경로 탐색
#         model_path, scaler_path = find_matching_model(base_name)
#         if not model_path or not scaler_path:
#             print(f"⚠️ {base_name}: 모델 또는 스케일러 없음, 건너뜀")
#             return None

#         # 데이터 불러오기
#         df = pd.read_csv(file_path, encoding="utf-8-sig")
#         if "사용량" not in df.columns:
#             print(f"⚠️ {base_name}: '사용량' 컬럼 없음, 건너뜀")
#             return None

#         values = df["사용량"].astype(float).values.reshape(-1, 1)

#         # 스케일러 및 모델 로드
#         with open(scaler_path, "rb") as sf:
#             scaler = joblib.load(sf)
#         model = load_model(model_path)

#         scaled = scaler.transform(values)

#         if len(scaled) < LOOKBACK:
#             print(f"⚠️ {base_name}: 데이터가 너무 짧음, 건너뜀")
#             return None

#         # 입력 시퀀스 준비
#         X_input = scaled[-LOOKBACK:].reshape(1, LOOKBACK, 1)

#         # 예측 수행
#         predicted_scaled = model.predict(X_input, verbose=0)
#         predicted_value = scaler.inverse_transform(predicted_scaled)[0][0]
#         actual_value = values[-1][0]

#         # ==============================================
#         # 🔸 고독사 방지용 상태 판별 로직
#         # 예측보다 실제 사용량이 적을수록 위험
#         # ==============================================
#         diff = actual_value - predicted_value
#         diff_ratio = diff / predicted_value if predicted_value != 0 else 0

#         if diff_ratio <= -0.3:
#             status = "🚨 위험"   # 실제 사용량이 예측보다 30% 이상 적음
#         elif diff_ratio <= -0.15:
#             status = "⚠️ 경고"   # 실제 사용량이 예측보다 15~30% 적음
#         else:
#             status = "✅ 정상"   # 정상 범위

#         # 결과 저장
#         result_df = pd.DataFrame({
#             "세대": [base_name],
#             "날짜": [today],
#             "예측값": [round(predicted_value, 2)],
#             "실제값": [round(actual_value, 2)],
#             "차이": [round(abs(diff), 2)],
#             "상태": [status]
#         })

#         save_path = os.path.join(RESULT_DIR, f"{base_name}_today.csv")
#         result_df.to_csv(save_path, index=False, encoding="utf-8-sig")
#         print(f"✅ {base_name}: 예측 완료 → 상태: {status}")

#         return result_df.iloc[0].to_dict()

#     except Exception as e:
#         print(f"❌ {file} 처리 중 오류: {e}")
#         return None

# # ==============================================
# # 🔹 전체 실행
# # ==============================================
# if __name__ == "__main__":
#     print("⚡ 전기 데이터 예측 시작...\n")
#     results = []

#     for file in os.listdir(DATA_DIR):
#         if file.endswith(".csv") and "electricity" in file.lower():
#             res = predict_for_house(file)
#             if res:
#                 results.append(res)

#     if results:
#         summary_df = pd.DataFrame(results)
#         summary_path = os.path.join(RESULT_DIR, "today_summary.csv")
#         summary_df.to_csv(summary_path, index=False, encoding="utf-8-sig")

#         # 상태별 통계 출력 (발표용)
#         danger_count = sum(df["상태"] == "🚨 위험" for _, df in summary_df.iterrows())
#         warn_count = sum(df["상태"] == "⚠️ 경고" for _, df in summary_df.iterrows())
#         normal_count = sum(df["상태"] == "✅ 정상" for _, df in summary_df.iterrows())

#         print(f"\n📊 요약 결과 저장 완료 → {summary_path}")
#         print(f"🚨 위험 세대: {danger_count}개")
#         print(f"⚠️ 경고 세대: {warn_count}개")
#         print(f"✅ 정상 세대: {normal_count}개")

#     else:
#         print("\n⚠️ 결과가 없습니다. (전기 모델 또는 데이터 확인 필요)")


# ==============================================
# 🔹 predict.py — 고독사 방지용 (2025.10.17 수정 + 과거 기록 누적)
# ==============================================
import os
import pandas as pd
import numpy as np
from tensorflow.keras.models import load_model
import joblib
from datetime import datetime

# ==============================================
# 🔹 경로 설정
# ==============================================
BASE_DIR = os.path.normpath(r"C:\Users\user\Desktop\backup2\ai")
MODEL_DIR = os.path.join(BASE_DIR, "models")
DATA_DIR = os.path.join(BASE_DIR, "data", "october")
RESULT_DIR = os.path.join(BASE_DIR, "data", "results")
HISTORY_DIR = os.path.join(RESULT_DIR, "history")  # ✅ 추가 (히스토리 저장 폴더)

os.makedirs(RESULT_DIR, exist_ok=True)
os.makedirs(HISTORY_DIR, exist_ok=True)

today = datetime.now().strftime("%Y-%m-%d")
LOOKBACK = 15

# ==============================================
# 🔹 모델 / 스케일러 자동 탐색
# ==============================================
def find_matching_model(base_name):
    h5_file, pkl_file = None, None
    for f in os.listdir(MODEL_DIR):
        f_path = os.path.join(MODEL_DIR, f)
        if base_name in f and f.endswith(".h5"):
            h5_file = f_path
        elif base_name in f and f.endswith(".pkl"):
            pkl_file = f_path
    return h5_file, pkl_file

# ==============================================
# 🔹 예측 함수
# ==============================================
def predict_for_house(file):
    try:
        if "water" in file.lower():
            return None

        base_name = file.replace(".csv", "")
        file_path = os.path.join(DATA_DIR, file)
        model_path, scaler_path = find_matching_model(base_name)

        if not model_path or not scaler_path:
            print(f"⚠️ {base_name}: 모델 또는 스케일러 없음, 건너뜀")
            return None

        df = pd.read_csv(file_path, encoding="utf-8-sig")
        if "사용량" not in df.columns:
            print(f"⚠️ {base_name}: '사용량' 컬럼 없음, 건너뜀")
            return None

        values = df["사용량"].astype(float).values.reshape(-1, 1)
        with open(scaler_path, "rb") as sf:
            scaler = joblib.load(sf)
        model = load_model(model_path)
        scaled = scaler.transform(values)

        if len(scaled) < LOOKBACK:
            print(f"⚠️ {base_name}: 데이터가 너무 짧음, 건너뜀")
            return None

        X_input = scaled[-LOOKBACK:].reshape(1, LOOKBACK, 1)
        predicted_scaled = model.predict(X_input, verbose=0)
        predicted_value = scaler.inverse_transform(predicted_scaled)[0][0]
        actual_value = values[-1][0]

        diff = actual_value - predicted_value
        diff_ratio = diff / predicted_value if predicted_value != 0 else 0

        if diff_ratio <= -0.3:
            status = "🚨 위험"
        elif diff_ratio <= -0.15:
            status = "⚠️ 경고"
        else:
            status = "✅ 정상"

        result_df = pd.DataFrame({
            "세대": [base_name],
            "날짜": [today],
            "예측값": [round(predicted_value, 2)],
            "실제값": [round(actual_value, 2)],
            "차이": [round(abs(diff), 2)],
            "상태": [status]
        })

        save_path = os.path.join(RESULT_DIR, f"{base_name}_today.csv")
        result_df.to_csv(save_path, index=False, encoding="utf-8-sig")
        print(f"✅ {base_name}: 예측 완료 → 상태: {status}")

        # ==============================================
        # ✅ 추가: 과거 기록 파일(history) 누적 저장
        # ==============================================
        dong, ho, _ = base_name.split("_")
        hist_path = os.path.join(HISTORY_DIR, f"{dong}_{ho}_electricity_history.csv")

        if os.path.exists(hist_path):
            history_df = pd.read_csv(hist_path, encoding="utf-8-sig")
            # 중복 날짜 방지 (오늘 날짜가 이미 있으면 업데이트)
            history_df = history_df[history_df["날짜"] != today]
            history_df = pd.concat([history_df, result_df], ignore_index=True)
        else:
            history_df = result_df

        history_df.to_csv(hist_path, index=False, encoding="utf-8-sig")
        # ==============================================

        return result_df.iloc[0].to_dict()

    except Exception as e:
        print(f"❌ {file} 처리 중 오류: {e}")
        return None

# ==============================================
# 🔹 전체 실행
# ==============================================
if __name__ == "__main__":
    print("⚡ 전기 데이터 예측 시작...\n")
    results = []

    for file in os.listdir(DATA_DIR):
        if file.endswith(".csv") and "electricity" in file.lower():
            res = predict_for_house(file)
            if res:
                results.append(res)

    if results:
        summary_df = pd.DataFrame(results)
        summary_path = os.path.join(RESULT_DIR, "today_summary.csv")
        summary_df.to_csv(summary_path, index=False, encoding="utf-8-sig")

        danger_count = sum(df["상태"] == "🚨 위험" for _, df in summary_df.iterrows())
        warn_count = sum(df["상태"] == "⚠️ 경고" for _, df in summary_df.iterrows())
        normal_count = sum(df["상태"] == "✅ 정상" for _, df in summary_df.iterrows())

        print(f"\n📊 요약 결과 저장 완료 → {summary_path}")
        print(f"🚨 위험 세대: {danger_count}개")
        print(f"⚠️ 경고 세대: {warn_count}개")
        print(f"✅ 정상 세대: {normal_count}개")
    else:
        print("\n⚠️ 결과가 없습니다. (전기 모델 또는 데이터 확인 필요)")
