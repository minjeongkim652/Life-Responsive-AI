# ai/scripts/prepare_data.py
import pandas as pd
import os

# === 1. CSV 불러오기 ===
input_path = os.path.join("data", "raw", "usage_all.csv")
df = pd.read_csv(input_path)

# === 2. 날짜형 변환 ===
df['검침연월'] = pd.to_datetime(df['검침연월'], errors='coerce')

# === 3. 필요한 컬럼만 사용 ===
df = df[['검침연월', '주택명', '동', '호', '구분', '일자', '사용량']]

# === 4. '일자'를 정수로 변환 (혹시 문자열이면) ===
df['일자'] = pd.to_numeric(df['일자'], errors='coerce')

# === 5. 실제 날짜 만들기 (검침연월 + 일자) ===
df['날짜'] = df['검침연월'] + pd.to_timedelta(df['일자'] - 1, unit='D')

# === 6. 월 구분, 전기/수도별로 나눠보기 (확인용)
print("데이터 예시:")
print(df.head())

# === 7. 동/호/구분 기준으로 일자별 사용량 합산 ===
pivot_df = (
    df.groupby(['날짜', '구분'], as_index=False)['사용량']
      .sum()
      .sort_values('날짜')
)

# === 8. 피벗 테이블로 전기/수도 한 줄에 나타내기 ===
pivot_df = pivot_df.pivot(index='날짜', columns='구분', values='사용량').reset_index()

# === 9. 결측치(빈칸)는 0으로 채우기 ===
pivot_df = pivot_df.fillna(0)

# === 10. 저장 ===
# === 10. 저장 ===
output_path = os.path.join(os.getcwd(), "data", "processed", "usage_long.csv")
os.makedirs(os.path.dirname(output_path), exist_ok=True)
pivot_df.to_csv(output_path, index=False, encoding='utf-8-sig')

print(f"\n✅ 전처리 완료! 절대경로 저장: {output_path}")

print("✅ 데이터 행 수:", len(pivot_df))
print("✅ 컬럼:", list(pivot_df.columns))
