document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("abnormal-results-container");

    try {
        // 🚨 여기서 type은 "수도" or "전기" 선택 가능
        const res = await fetch("/api/abnormal?dong=101&type=수도");
        const result = await res.json();
        const data = result.data;

        if (!data || data.length === 0) {
            container.innerHTML = "<p>데이터가 없습니다.</p>";
            return;
        }

        // ✅ 테이블 생성
        const table = document.createElement("table");
        table.className = "usage-table";
        table.innerHTML = `
            <thead>
                <tr>
                    <th>동</th>
                    <th>호</th>
                    <th>평균</th>
                    <th>현재값</th>
                    <th>상태</th>
                </tr>
            </thead>
        `;

        const tbody = document.createElement("tbody");
        data.forEach(d => {
            tbody.innerHTML += `
                <tr>
                    <td>${d.동}</td>
                    <td>${d.호}</td>
                    <td>${d.평균}</td>
                    <td>${d.현재값}</td>
                    <td>${d.상태}</td>
                </tr>
            `;
        });

        table.appendChild(tbody);
        container.innerHTML = "";
        container.appendChild(table);

    } catch (err) {
        console.error(err);
        container.innerHTML = "<p style='color:red'>에러 발생</p>";
    }
});
