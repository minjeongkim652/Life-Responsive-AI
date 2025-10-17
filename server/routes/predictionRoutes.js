const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const RESULT_PATH = path.join(__dirname, "../../ai/data/results/today_summary.csv");

router.get("/today", (req, res) => {
  try {
    if (!fs.existsSync(RESULT_PATH)) {
      return res.status(404).json({ message: "결과 파일이 없습니다." });
    }

    const rows = [];

    fs.createReadStream(RESULT_PATH)
      .pipe(csv())
      .on("data", (r) => {
        // ✅ 모든 key 이름에서 BOM 제거
        const clean = {};
        for (const key in r) {
          const newKey = key.replace(/\ufeff/g, "").trim(); // BOM 제거
          clean[newKey] = r[key];
        }

        // ✅ 세대 분리 처리 (동 / 호 / 구분)
        if (clean["세대"]) {
          const parts = clean["세대"].split("_");
          clean["동"] = parts[0] || "";
          clean["호"] = parts[1] || "";
          clean["구분"] = parts[2] || "";
        }

        // ✅ 숫자값 형식 정리
        ["예측값", "실제값", "차이"].forEach((key) => {
          if (clean[key]) {
            const num = Number(clean[key]);
            clean[key] = isNaN(num) ? clean[key] : num.toFixed(2);
          }
        });

        rows.push(clean);
      })
      .on("end", () => {
        console.log(`📦 예측 결과 ${rows.length}건 불러옴`);
        res.json(rows);
      });
  } catch (e) {
    console.error("❌ 예측 결과 읽기 오류:", e);
    res.status(500).json({ message: "서버 오류" });
  }
});

module.exports = router;
