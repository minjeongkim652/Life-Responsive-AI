import pandas as pd
import os

# 1️⃣ 파일 경로 설정
input_path = r"C:\Users\user\Desktop\backup2\ai\data\raw\usage_all_data.csv"
output_base = r"C:\Users\user\Desktop\backup2\ai\data\processed_by_house"

# 2️⃣ 데이터 불러오기
df = pd.read_csv(input_path)

# 3️⃣ 날짜 처리 (검침연월 + 일자 → 날짜)
df['검침연월'] = pd.to_datetime(df['검침연월'], errors='coerce')
df['일자'] = pd.to_numeric(df['일자'], errors='coerce')
df['날짜'] = df['검침연월'] + pd.to_timedelta(df['일자'] - 1, unit='D')

# 4️⃣ 필요한 컬럼만 유지
df = df[['날짜', '동', '호', '구분', '사용량']]

# 5️⃣ 저장 폴더 생성
os.makedirs(output_base, exist_ok=True)

# 6️⃣ 세대별로 CSV 파일 분리 저장
grouped = df.groupby(['동', '호', '구분'])
for (dong, ho, gubun), group in grouped:
    group = group.sort_values('날짜')
    filename = f"{dong}_{ho}_{gubun}.csv"
    save_path = os.path.join(output_base, filename)
    group.to_csv(save_path, index=False, encoding='utf-8-sig')
    print(f"✅ 저장 완료: {save_path} (행 수: {len(group)})")

print("\n🏁 모든 세대별 CSV 생성 완료!")
