// client/static/js/contact.js

const CONTACT_API_URL = 'http://127.0.0.1:5002/api/contacts';

document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
    setupEventListeners();
});

async function loadContacts() {
    const params = new URLSearchParams(window.location.search);
    try {
        const response = await fetch(`${CONTACT_API_URL}?${params.toString()}`, { credentials: 'include' });
        if (!response.ok) {
            if(response.status === 401) { // Unauthorized
                alert('로그인이 필요한 서비스입니다.');
                window.location.href = 'login.html';
                return;
            }
            throw new Error('Failed to fetch contacts');
        }
        const contacts = await response.json();
        renderContacts(contacts);
    } catch (error) {
        console.error(error);
        const tbody = document.querySelector('.contact-table tbody');
        tbody.innerHTML = `<tr><td colspan="7">데이터를 불러오는 중 오류가 발생했습니다.</td></tr>`;
    }
}

function renderContacts(contacts) {
    const tbody = document.querySelector('.contact-table tbody');
    tbody.innerHTML = '';
    if (contacts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">등록된 어르신 정보가 없습니다.</td></tr>';
        return;
    }
    contacts.forEach(contact => {
        const address = contact.address || {};
        const fullAddress = [
            address.province,
            address.city,
            address.street,
            address.buildingNumber,
            address.apartmentName,
            address.dong,
            address.ho
        ].filter(Boolean).join(' '); // null이나 undefined가 아닌 값만 합침

        const guardian = contact.guardian || {};
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${contact.name}<br><small>${contact.birthdate || ''}</small></td>
            <td>${fullAddress}</td>
            <td>${contact.phone || ''}</td>
            <td>${guardian.name || ''} (${guardian.relationship || ''})<br><small>${guardian.phone || ''}</small></td>
            <td><span class="status-badge status-${contact.status.toLowerCase()}">${contact.status}</span></td>
            <td class="notes-cell">${(contact.notes || '').replace(/\n/g, '<br>')}</td>
            <td>
                <div class="action-buttons">
                    <a href="tel:${contact.phone}" class="btn-action" title="전화 걸기"><img src="../static/images/call.png"></a>
                    <button type="button" class="btn-action btn-memo" data-id="${contact._id}" data-notes="${contact.notes || ''}" title="메모"><img src="../static/images/memo.png"></button>
                    <a href="contact_form.html?id=${contact._id}" class="btn-action" title="수정"><img src="../static/images/edit.png"></a>
                    <button type="button" class="btn-action btn-delete" data-id="${contact._id}" title="삭제"><img src="../static/images/delete.png"></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function setupEventListeners() {
    // 검색 폼
    const searchForm = document.getElementById('search-form');
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        window.location.search = new URLSearchParams(new FormData(searchForm)).toString();
    });

    // 테이블 내 버튼 이벤트 위임 (메모, 삭제)
    document.querySelector('.contact-table').addEventListener('click', async (e) => {
        const button = e.target.closest('.btn-action');
        if (!button) return;

        const contactId = button.dataset.id;

        // 메모 버튼
        if (button.classList.contains('btn-memo')) {
            const notes = button.dataset.notes;
            openMemoModal(contactId, notes);
        }

        // 삭제 버튼
        if (button.classList.contains('btn-delete')) {
            if (confirm('정말로 이 어르신 정보를 삭제하시겠습니까?')) {
                try {
                    const response = await fetch(`${CONTACT_API_URL}/${contactId}`, { method: 'DELETE', credentials: 'include' });
                    const result = await response.json();
                    if (response.ok) {
                        alert(result.message);
                        loadContacts(); // 목록 새로고침
                    } else {
                        alert('삭제 실패: ' + result.message);
                    }
                } catch (err) {
                    alert('삭제 중 오류 발생');
                }
            }
        }
    });

    // 모달 관련 이벤트
    const modal = document.getElementById('memo-modal');
    document.querySelector('.modal-close').addEventListener('click', closeMemoModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeMemoModal(); });
    document.getElementById('memo-form').addEventListener('submit', saveMemo);
}

function openMemoModal(contactId, notes) {
    const modal = document.getElementById('memo-modal');
    modal.style.display = 'flex';
    document.getElementById('memo-text').value = notes;
    modal.dataset.contactId = contactId;
}

function closeMemoModal() {
    const modal = document.getElementById('memo-modal');
    modal.style.display = 'none';
}

async function saveMemo(e) {
    e.preventDefault();
    const modal = document.getElementById('memo-modal');
    const contactId = modal.dataset.contactId;
    const notes = document.getElementById('memo-text').value;

    try {
        const response = await fetch(`${CONTACT_API_URL}/memo/${contactId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notes }),
            credentials: 'include'
        });
        const result = await response.json();
        if (response.ok) {
            alert(result.message);
            closeMemoModal();
            loadContacts(); // 목록 새로고침
        } else {
            alert('메모 저장 실패: ' + result.message);
        }
    } catch (err) {
        alert('메모 저장 중 오류 발생');
    }
}