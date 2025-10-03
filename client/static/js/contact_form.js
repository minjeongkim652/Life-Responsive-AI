// client/static/js/contact_form.js

const CONTACT_API_URL = 'http://127.0.0.1:5002/api/contacts';

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const contactId = params.get('id');
    const isEditMode = contactId !== null;

    const form = document.getElementById('contact-form');
    const formTitle = document.getElementById('form-title');
    const submitButton = document.getElementById('submit-button');

    if (isEditMode) {
        // --- 수정 모드 --- //
        formTitle.textContent = '어르신 수정';
        submitButton.textContent = '수정하기';
        loadContactForEdit(contactId);
    }

    // --- 폼 제출 이벤트 --- //
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = {
            name: formData.get('name'),
            birthdate: formData.get('birthdate'),
            postcode: formData.get('postcode'),
            address: formData.get('address'),
            detailAddress: formData.get('detailAddress'),
            phone: formData.get('phone'),
            status: formData.get('status'),
            guardian: {
                name: formData.get('guardian.name'),
                relationship: formData.get('guardian.relationship'),
                phone: formData.get('guardian.phone')
            }
        };

        const url = isEditMode ? `${CONTACT_API_URL}/${contactId}` : CONTACT_API_URL;
        const method = isEditMode ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
                credentials: 'include'
            });

            const result = await response.json();
            if (response.ok) {
                alert(result.message);
                window.location.href = 'contact-list.html';
            } else {
                alert('저장 실패: ' + result.message);
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('저장 중 오류가 발생했습니다.');
        }
    });

    // --- 주소 검색 버튼 --- //
    document.getElementById('btn-address-search').addEventListener('click', execDaumPostcode);
});

// 수정 모드일 때 기존 연락처 정보 불러오기
async function loadContactForEdit(id) {
    try {
        const response = await fetch(`${CONTACT_API_URL}/${id}`, { credentials: 'include' });
        if (!response.ok) {
            if(response.status === 401) { window.location.href = 'login.html'; }
            throw new Error('Failed to fetch contact data.');
        }
        const contact = await response.json();
        
        // 폼에 데이터 채우기
        document.getElementById('name').value = contact.name || '';
        document.getElementById('birthdate').value = contact.birthdate || '';
        document.getElementById('postcode').value = contact.postcode || '';
        document.getElementById('address').value = contact.address || '';
        document.getElementById('detailAddress').value = contact.detailAddress || '';
        document.getElementById('phone').value = contact.phone || '';
        document.getElementById('status').value = contact.status || '정상';
        if (contact.guardian) {
            document.getElementById('guardian_name').value = contact.guardian.name || '';
            document.getElementById('guardian_relationship').value = contact.guardian.relationship || '';
            document.getElementById('guardian_phone').value = contact.guardian.phone || '';
        }

    } catch (error) {
        console.error('Error loading contact data:', error);
        alert('연락처 정보를 불러오는 데 실패했습니다.');
        window.location.href = 'contact-list.html';
    }
}

// 다음 주소 검색 API
function execDaumPostcode() {
    new daum.Postcode({
        oncomplete: function(data) {
            document.getElementById('postcode').value = data.zonecode;
            document.getElementById("address").value = data.userSelectedType === 'R' ? data.roadAddress : data.jibunAddress;
            document.getElementById("detailAddress").focus();
        }
    }).open();
}
