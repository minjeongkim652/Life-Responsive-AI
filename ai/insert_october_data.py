import os
import pandas as pd
from pymongo import MongoClient
from datetime import datetime

# ✅ 1. MongoDB 연결
client = MongoClient("mongodb://localhost:27017/")  # 필요시 포트 수정 (예: 27017)
db = client["crud_app"]  # DB 이름 (기존 사용 DB)
collection = db["usage_data"]  # ✅ 기존 데이터 컬렉션 이름과 동일하게 설정

# ✅ 2. 10월 데이터 폴더 경로
base_path = r"C:\Users\user\Desktop\backup2\ai\data\october"

# ✅ 3. 폴더 내 모든 CSV 파일 반복
for filename in os.listdir(base_path):
    if filename.endswith(".csv"):
        filepath = os.path.join(base_path, filename)

        # 파일명 예: 101_101_electricity.csv → [동, 호, 구분]
        parts = filename.replace(".csv", "").split("_")
        if len(parts) != 3:
            print(f"⚠️ 파일명 형식이 올바르지 않음: {filename}")
            continue

        dong, ho, usage_type = parts
        usage_type_kor = "전기" if usage_type.lower() == "electricity" else "수도"

        # ✅ CSV 읽기
        df = pd.read_csv(filepath)

        # ✅ 문서 리스트 생성
        records = []
        for _, row in df.iterrows():
            try:
                date_str = str(row["날짜"]).strip()
                usage_value = int(row["사용량"])

                # 날짜 형식 변환
                date_obj = datetime.strptime(date_str, "%Y-%m-%d")

                record = {
                    "검침연월": datetime.strptime(date_str[:7] + "-01", "%Y-%m-%d"),  # ✅ Date 타입
                    "임대구분": "영구",
                    "주택명": "비둘기아파트",
                    "동": int(dong),
                    "호": int(ho),
                    "구분": usage_type_kor,
                    "일자": date_obj.day,
                    "사용량": usage_value
                }
                records.append(record)

            except Exception as e:
                print(f"❌ {filename} 처리 중 오류 (날짜: {row.get('날짜')}): {e}")

        # ✅ MongoDB에 삽입
        if records:
            collection.insert_many(records)
            print(f"✅ {filename} ({len(records)}건) 삽입 완료")

print("🎉 모든 10월 데이터 MongoDB 삽입 완료!")
