import os
import pandas as pd
import numpy as np
from tensorflow.keras.models import load_model
import joblib

# ==============================================
# 🔹 경로 설정
# ==============================================
BASE_DIR = r"C:\Users\user\Desktop\backup2\ai"
MODEL_DIR = os.path.join(BASE_DIR, "models")
DATA_DIR = os.path.join(BASE_DIR, "data", "october")

lookback = 15  # LSTM 입력 길이

# ==============================================
# 🔹 한 세대 예측 정확도 테스트 함수
# ==============================================
def evaluate_model(base_name):
    model_path = os.path.join(MODEL_DIR, f"{base_name}.h5")
    scaler_path = os.path.join(MODEL_DIR, f"{base_name}_scaler.pkl")
    data_path = os.path.join(DATA_DIR, f"{base_name}.csv")

    if not os.path.exists(model_path) or not os.path.exists(scaler_path) or not os.path.exists(data_path):
        print(f"⚠️ {base_name} : 파일 누락 → 건너뜀")
        return None

    # 데이터 불러오기
    df = pd.read_csv(data_path)
    if '사용량' not in df.columns:
        return None

    values = df['사용량'].values.reshape(-1, 1)
    if len(values) <= lookback:
        print(f"⚠️ {base_name} : 데이터 너무 짧음 → 건너뜀")
        return None

    scaler = joblib.load(scaler_path)
    model = load_model(model_path)

    scaled = scaler.transform(values)
    preds, trues = [], []

    # 매일 예측 → 실제값 비교
    for i in range(lookback, len(scaled)):
        X_input = scaled[i - lookback:i].reshape(1, lookback, 1)
        y_true = values[i][0]

        y_pred_scaled = model.predict(X_input)
        y_pred = scaler.inverse_transform(y_pred_scaled)[0][0]

        preds.append(y_pred)
        trues.append(y_true)

    preds, trues = np.array(preds), np.array(trues)
    mae = np.mean(np.abs(preds - trues))
    mape = np.mean(np.abs((preds - trues) / trues)) * 100
    accuracy = max(0, 100 - mape)

    print(f"✅ {base_name} | MAE: {mae:.2f} | MAPE: {mape:.2f}% | 정확도: {accuracy:.2f}%")

    # ==============================================
    # 🔹 예측 기록 저장 (추가된 부분)
    # ==============================================
    history_df = pd.DataFrame({
        '날짜': df['날짜'].iloc[lookback:],
        '실제값': trues,
        '예측값': preds
    })
    
    history_dir = os.path.join(BASE_DIR, "data", "results", "history")
    os.makedirs(history_dir, exist_ok=True)
    history_save_path = os.path.join(history_dir, f"{base_name}_history.csv")
    history_df.to_csv(history_save_path, index=False, encoding="utf-8-sig")
    print(f"💾 {base_name} 예측 기록 저장 완료")

    return {"세대": base_name, "MAE": mae, "MAPE": mape, "정확도": accuracy}


# ==============================================
# 🔹 전체 테스트 실행
# ==============================================
if __name__ == "__main__":
    results = []
    for file in os.listdir(DATA_DIR):
        if file.endswith(".csv"):
            base_name = file.replace(".csv", "")
            res = evaluate_model(base_name)
            if res:
                results.append(res)

    if results:
        df = pd.DataFrame(results)
        avg_acc = df["정확도"].mean()
        print("\n📊 전체 평균 정확도:", round(avg_acc, 2), "%")
        print(df.head())
        df.to_csv(os.path.join(BASE_DIR, "data", "results", "accuracy_summary.csv"), index=False, encoding="utf-8-sig")
        print("\n💾 결과 저장 완료 → accuracy_summary.csv")
    else:
        print("\n⚠️ 테스트할 데이터가 없습니다.")
