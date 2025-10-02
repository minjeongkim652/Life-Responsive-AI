function execDaumPostcode() {
    new daum.Postcode({
        oncomplete: function(data) {
            var addr = data.userSelectedType === 'R' ? data.roadAddress : data.jibunAddress;
            document.getElementById('postcode').value = data.zonecode;
            document.getElementById("address").value = addr;
            document.getElementById("detailAddress").focus();
        }
    }).open();
}

document.addEventListener('DOMContentLoaded', async () => {
    // Check login status
    fetch('/api/auth/status').then(res => res.json()).then(data => {
        if (!data.loggedIn) {
            alert('로그인이 필요한 서비스입니다.');
            window.location.href = '/login.html';
        }
    });

    const form = document.getElementById('contact-form');
    const formTitle = document.getElementById('form-title');
    const submitButton = document.getElementById('submit-button');
    
    const urlParams = new URLSearchParams(window.location.search);
    const contactId = urlParams.get('id');
    const isEditMode = Boolean(contactId);

    if (isEditMode) {
        formTitle.textContent = '어르신 수정';
        submitButton.textContent = '수정하기';

        // Fetch existing contact data
        try {
            const response = await fetch(`/api/contacts/${contactId}`);
            if (!response.ok) throw new Error('Failed to fetch contact data.');
            const contact = await response.json();

            // Populate the form
            document.getElementById('name').value = contact.name || '';
            document.getElementById('postcode').value = contact.postcode || '';
            document.getElementById('address').value = contact.address || '';
            document.getElementById('detailAddress').value = contact.detailAddress || '';
            document.getElementById('phone').value = contact.phone || '';
            if (contact.guardian) {
                document.getElementById('guardian_name').value = contact.guardian.name || '';
                document.getElementById('guardian_relationship').value = contact.guardian.relationship || '';
                document.getElementById('guardian_phone').value = contact.guardian.phone || '';
            }
            document.getElementById('status').value = contact.status || '정상';

        } catch (error) {
            console.error('Error populating form:', error);
            form.innerHTML = '<p>데이터를 불러오는 데 실패했습니다.</p>';
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const url = isEditMode ? `/api/contacts/${contactId}` : '/api/contacts';
        const method = isEditMode ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                window.location.href = '/contact-list.html';
            } else {
                const result = await response.json();
                alert(result.message || '저장에 실패했습니다.');
            }
        } catch (error) {
            alert('저장 중 오류가 발생했습니다.');
        }
    });
});
