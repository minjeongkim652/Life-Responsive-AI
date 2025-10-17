document.addEventListener("DOMContentLoaded", async () => {
  const tableBody = document.querySelector("#anomalyTable tbody");

  try {
    const res = await fetch("http://127.0.0.1:5002/api/predictions/today");
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7">❌ 예측 결과가 없습니다.</td></tr>`;
      return;
    }

    data.forEach((row) => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${row.동}</td>
        <td>${row.호}</td>
        <td>${row.구분}</td>
        <td>${row.실제사용량.toFixed(2)}</td>
        <td>${row.예측사용량.toFixed(2)}</td>
        <td>${row.차이.toFixed(2)}</td>
        <td class="${row.상태 === '위험' ? 'danger' : 'normal'}">${row.상태}</td>
      `;

      tableBody.appendChild(tr);
    });
  } catch (error) {
    console.error("❌ 오류:", error);
    tableBody.innerHTML = `<tr><td colspan="7">⚠️ 서버 연결 오류</td></tr>`;
  }
});
