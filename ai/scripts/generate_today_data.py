import os
import pandas as pd
import random
from datetime import datetime, timedelta

# 🔹 날짜 범위 설정 (10월 1일 ~ 10월 17일)
start_date = datetime(2025, 10, 1)
end_date = datetime(2025, 10, 17)
date_list = [(start_date + timedelta(days=i)).strftime("%Y-%m-%d")
             for i in range((end_date - start_date).days + 1)]

# 🔹 저장 경로 설정
output_dir = r"C:\Users\user\Desktop\backup2\ai\data\october"
os.makedirs(output_dir, exist_ok=True)

# 🔹 테스트용 세대 리스트 (101동 101~1502호)
dong = 101
hosu_list = [
    101, 102, 201, 202, 301, 302, 401, 402,
    501, 502, 601, 602, 701, 702, 801, 802,
    901, 902, 1001, 1002, 1101, 1102, 1201, 1202,
    1301, 1302, 1401, 1402, 1501, 1502
]

# 🔹 구분 (전기, 수도)
types = ["water", "electricity"]

for gubun in types:
    for ho in hosu_list:
        data = []

        # 날짜별 랜덤 사용량 생성
        for date in date_list:
            if gubun == "water":
                usage = random.randint(100, 1200)  # 수도
            else:
                usage = random.randint(3000, 9000)  # 전기
            data.append({"날짜": date, "사용량": usage})

        # 데이터프레임 생성 및 저장
        df = pd.DataFrame(data)
        filename = f"{dong}_{ho}_{gubun}.csv"
        save_path = os.path.join(output_dir, filename)
        df.to_csv(save_path, index=False, encoding="utf-8-sig")

        print(f"✅ 생성 완료: {filename} ({len(df)}일치 데이터)")

print("\n🎉 모든 세대의 10월 1일~17일 더미데이터 생성 완료!")
