import os
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
import joblib

# ==============================================
# 🔹 경로 설정
# ==============================================
BASE_DIR = os.path.normpath(r"C:\Users\user\Desktop\backup2\ai")
DATA_DIR = os.path.join(BASE_DIR, "data", "october")
MODEL_DIR = os.path.join(BASE_DIR, "models")

os.makedirs(MODEL_DIR, exist_ok=True)

# ==============================================
# 🔹 LSTM 파라미터
# ==============================================
LOOKBACK = 15          # 15일 데이터를 기반으로 다음날 예측
EPOCHS = 150           # 학습 반복 횟수
BATCH_SIZE = 8         # 미니배치 크기

# ==============================================
# 🔹 개선된 LSTM 모델 정의
# ==============================================
def create_lstm_model(input_shape):
    """2층 LSTM + Dropout으로 일반화 성능 강화"""
    model = Sequential()
    model.add(LSTM(64, return_sequences=True, activation='tanh', input_shape=input_shape))
    model.add(Dropout(0.2))
    model.add(LSTM(32, activation='tanh'))
    model.add(Dense(1))
    model.compile(optimizer='adam', loss='mse')
    return model


# ==============================================
# 🔹 데이터 시퀀스 준비
# ==============================================
def prepare_data(series, lookback=LOOKBACK):
    """LSTM 학습용 시퀀스 데이터 생성"""
    X, y = [], []
    for i in range(len(series) - lookback):
        X.append(series[i:i+lookback])
        y.append(series[i+lookback])
    return np.array(X), np.array(y)


# ==============================================
# 🔹 세대별 학습 함수
# ==============================================
def train_for_house(file):
    try:
        # 수도 데이터는 스킵
        if "water" in file.lower():
            print(f"💧 {file} → 수도 데이터 건너뜀")
            return None

        base_name = file.replace(".csv", "")
        file_path = os.path.join(DATA_DIR, file)
        df = pd.read_csv(file_path, encoding="utf-8-sig")

        if "사용량" not in df.columns:
            print(f"⚠️ {base_name}: '사용량' 컬럼 없음, 건너뜀")
            return None

        # --- 이상치 제거 ---
        df["사용량"] = df["사용량"].astype(float)
        q1 = df["사용량"].quantile(0.25)
        q3 = df["사용량"].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        before_len = len(df)
        df = df[(df["사용량"] >= lower) & (df["사용량"] <= upper)]
        after_len = len(df)
        if before_len != after_len:
            print(f"🧹 {base_name}: 이상치 {before_len - after_len}건 제거")

        # --- 이동평균 smoothing (급등/급락 완화) ---
        df["사용량"] = df["사용량"].rolling(window=3, min_periods=1).mean()

        # --- 데이터 부족 시 스킵 ---
        if len(df) <= LOOKBACK:
            print(f"⚠️ {base_name}: 데이터가 너무 짧음, 건너뜀")
            return None

        # --- 데이터 정규화 ---
        values = df["사용량"].values.reshape(-1, 1)
        scaler = MinMaxScaler(feature_range=(0, 1))
        scaled = scaler.fit_transform(values)

        # --- 학습 데이터 준비 ---
        X, y = prepare_data(scaled)
        X = X.reshape((X.shape[0], X.shape[1], 1))

        # --- 모델 생성 및 학습 ---
        model = create_lstm_model((X.shape[1], 1))
        model.fit(X, y, epochs=EPOCHS, batch_size=BATCH_SIZE, verbose=1)

        # --- 모델 및 스케일러 저장 ---
        model_path = os.path.join(MODEL_DIR, f"{base_name}.h5")
        scaler_path = os.path.join(MODEL_DIR, f"{base_name}_scaler.pkl")
        model.save(model_path)
        joblib.dump(scaler, scaler_path)

        print(f"✅ {base_name}: 학습 완료 → 모델 저장됨")

        return base_name

    except Exception as e:
        print(f"❌ {file} 처리 중 오류: {e}")
        return None


# ==============================================
# 🔹 전체 학습 실행
# ==============================================
if __name__ == "__main__":
    print("⚡ 101_1502_electricity 학습만 실행...\n")

    target_file = "101_1502_electricity.csv"
    res = train_for_house(target_file)

    if res:
        print(f"\n🎉 {res} 세대 학습 완료")
    else:
        print("\n⚠️ 학습 실패 또는 데이터 확인 필요.")
