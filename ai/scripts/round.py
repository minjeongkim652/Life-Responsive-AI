import pandas as pd

# 🔹 경로 설정
file_path = r"C:\Users\user\Desktop\backup2\ai\data\raw\usage_all_data.csv"

# 🔹 CSV 불러오기
df = pd.read_csv(file_path)

# 🔹 '사용량' 컬럼을 반올림 후 정수형으로 변환
df["사용량"] = df["사용량"].round(0).astype(int)

# 🔹 저장 (기존 이름 그대로 덮어쓰기)
df.to_csv(file_path, index=False, encoding="utf-8-sig")

print("✅ 사용량 컬럼이 정수로 변환 완료!")
