"""Run the complete reproducible AI demo pipeline with one command."""
from pathlib import Path
import subprocess
import sys

SCRIPTS = [
    ("1/5 합성 원천 데이터 생성", "generate_demo_data.py"),
    ("2/5 데이터 품질 점검·보정", "preprocess_demo_data.py"),
    ("3/5 LSTM 학습·시간순 평가", "train_lstm_demo.py"),
    ("4/5 기준선 모델 비교", "compare_models.py"),
    ("5/5 대시보드 예측 결과 생성", "predict_lstm_demo.py"),
]


def main() -> None:
    script_dir = Path(__file__).resolve().parent
    for label, filename in SCRIPTS:
        print(f"\n{'=' * 60}\n{label}\n{'=' * 60}")
        subprocess.run([sys.executable, str(script_dir / filename)], check=True)
    print("\n✅ 완료: server를 시작하면 이상 감지 화면에서 최신 LSTM 결과를 볼 수 있습니다.")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as error:
        raise SystemExit(f"❌ 파이프라인이 중단되었습니다: {error.cmd}") from error
