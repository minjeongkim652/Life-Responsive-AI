# ==============================================
# 📈 모든 세대 LSTM 예측 성능 라인그래프 시각화 (한글 깨짐 해결)
# ==============================================
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.font_manager as fm
from matplotlib import rc
import os

# ✅ 1️⃣ 한글 폰트 설정
plt.rcParams['axes.unicode_minus'] = False  # 마이너스 깨짐 방지

# 윈도우 환경용 폰트 (맑은 고딕)
font_path = "C:/Windows/Fonts/malgun.ttf"
if os.path.exists(font_path):
    font_name = fm.FontProperties(fname=font_path).get_name()
    rc('font', family=font_name)
else:
    print("⚠️ '맑은 고딕' 폰트가 없어 기본 폰트로 표시됩니다.")

# ==============================================
# 🔹 데이터 불러오기
# ==============================================
RESULT_DIR = r"C:\Users\user\Desktop\backup2\ai\data\results"
files = [f for f in os.listdir(RESULT_DIR) if f.endswith("_today.csv")]
if not files:
    print("❌ 결과 파일이 없습니다.")
    exit()

df_list = []
for f in files:
    path = os.path.join(RESULT_DIR, f)
    temp = pd.read_csv(path, encoding='utf-8-sig')
    temp["세대"] = f.replace("_today.csv", "")
    df_list.append(temp)

df = pd.concat(df_list, ignore_index=True)

# 오차율 및 정확도 계산
df["오차율(%)"] = abs((df["예측값"] - df["실제값"]) / df["실제값"]) * 100
df["정확도(%)"] = 100 - df["오차율(%)"]

mean_mape = df["오차율(%)"].mean()
mean_acc = df["정확도(%)"].mean()

print("\n✅ 전체 평균 정확도:", round(mean_acc, 2), "%")
print("✅ 전체 평균 오차율:", round(mean_mape, 2), "%")

# ==============================================
# 🔹 그래프 1: 실제 vs 예측 (라인)
# ==============================================
plt.figure(figsize=(14, 6))
plt.plot(df["세대"], df["실제값"], marker='o', color='gray', label="실제값", linewidth=2)
plt.plot(df["세대"], df["예측값"], marker='o', color='dodgerblue', label="예측값", linewidth=2)
plt.title("세대별 실제값 vs 예측값", fontsize=16, pad=15)
plt.xlabel("세대", fontsize=12)
plt.ylabel("사용량", fontsize=12)
plt.xticks(rotation=90, fontsize=8)
plt.legend(fontsize=12)
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(RESULT_DIR, "line_actual_vs_pred_korean.png"), dpi=300)
plt.show()

# ==============================================
# 🔹 그래프 2: 세대별 정확도 곡선
# ==============================================
plt.figure(figsize=(14, 5))
plt.plot(df["세대"], df["정확도(%)"], color='seagreen', marker='o', linewidth=2)
plt.title("세대별 예측 정확도 (%)", fontsize=16, pad=15)
plt.xlabel("세대", fontsize=12)
plt.ylabel("정확도 (%)", fontsize=12)
plt.ylim(0, 105)
plt.xticks(rotation=90, fontsize=8)
plt.grid(alpha=0.4)
plt.tight_layout()
plt.savefig(os.path.join(RESULT_DIR, "accuracy_curve_korean.png"), dpi=300)
plt.show()

# ==============================================
# 🔹 그래프 3: 오차율 분포
# ==============================================
plt.figure(figsize=(8, 5))
plt.hist(df["오차율(%)"], bins=10, color='orange', edgecolor='black', alpha=0.8, density=True)
plt.title("예측 오차율(MAPE) 분포", fontsize=15)
plt.xlabel("오차율 (%)", fontsize=12)
plt.ylabel("빈도(확률밀도)", fontsize=12)
plt.grid(alpha=0.3)
plt.tight_layout()
plt.savefig(os.path.join(RESULT_DIR, "mape_distribution_korean.png"), dpi=300)
plt.show()

print("\n📊 그래프 생성 완료 (한글 정상 표시)")
print("🖼️ line_actual_vs_pred_korean.png")
print("🖼️ accuracy_curve_korean.png")
print("🖼️ mape_distribution_korean.png")
