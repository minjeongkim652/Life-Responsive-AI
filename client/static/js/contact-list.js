document.addEventListener('DOMContentLoaded', () => {
    // Check login status
    fetch('/api/auth/status').then(res => res.json()).then(data => {
        if (!data.loggedIn) {
            alert('로그인이 필요한 서비스입니다.');
            window.location.href = '/login.html';
        }
    });

    const contactTableBody = document.getElementById('contact-table-body');
    const searchForm = document.getElementById('contact-search-form');
    const memoModal = document.getElementById('memo-modal');
    const memoTextarea = document.getElementById('memo-textarea');
    const saveMemoButton = document.getElementById('save-memo-button');
    const closeMemoButton = document.getElementById('close-memo-button');
    let currentContactId = null;

    const renderTable = (contacts) => {
        contactTableBody.innerHTML = '';
        if (!contacts || contacts.length === 0) {
            contactTableBody.innerHTML = '<tr><td colspan="7">등록된 어르신 정보가 없습니다.</td></tr>';
            return;
        }
        contacts.forEach(contact => {
            const guardianInfo = (contact.guardian && contact.guardian.name) ? 
                `${contact.guardian.name} (${contact.guardian.relationship || ''})<br><small>${contact.guardian.phone || ''}</small>` : '';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${contact.name}</td>
                <td>${contact.address || ''} ${contact.detailAddress || ''}</td>
                <td>${contact.phone || ''}</td>
                <td>${guardianInfo}</td>
                <td><span class="status-badge status-${contact.status}">${contact.status}</span></td>
                <td class="notes-cell">${contact.notes || ''}</td>
                <td class="action-buttons">
                    <a href="tel:${contact.phone}" class="btn-action">전화</a>
                    <button type="button" class="btn-action btn-memo" data-id="${contact._id}" data-notes="${contact.notes || ''}">메모</button>
                    <a href="/contact_form.html?id=${contact._id}" class="btn-action">수정</a>
                    <button type="button" class="btn-action btn-delete" data-id="${contact._id}">삭제</button>
                </td>
            `;
            contactTableBody.appendChild(row);
        });
    };

    const loadContacts = async (searchQuery = '') => {
        try {
            const response = await fetch(`/api/contacts?search_query=${encodeURIComponent(searchQuery)}`);
            if (!response.ok) throw new Error('Failed to fetch contacts');
            const contacts = await response.json();
            renderTable(contacts);
        } catch (error) {
            console.error('Error loading contacts:', error);
            contactTableBody.innerHTML = '<tr><td colspan="7">연락처를 불러오는 중 오류가 발생했습니다.</td></tr>';
        }
    };

    // Search handler
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const searchQuery = document.getElementById('search_query').value;
        loadContacts(searchQuery);
    });

    // Event delegation for memo and delete buttons
    contactTableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-memo')) {
            currentContactId = e.target.dataset.id;
            memoTextarea.value = e.target.dataset.notes;
            memoModal.style.display = 'flex';
        }
        if (e.target.classList.contains('btn-delete')) {
            if (confirm('정말로 이 어르신 정보를 삭제하시겠습니까?')) {
                const contactId = e.target.dataset.id;
                fetch(`/api/contacts/${contactId}`, { method: 'DELETE' })
                    .then(response => {
                        if (response.ok) {
                            loadContacts(document.getElementById('search_query').value);
                        } else {
                            alert('삭제에 실패했습니다.');
                        }
                    });
            }
        }
    });

    // Memo modal logic
    closeMemoButton.addEventListener('click', () => memoModal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === memoModal) memoModal.style.display = 'none'; });

    saveMemoButton.addEventListener('click', () => {
        const notes = memoTextarea.value;
        fetch(`/api/contacts/${currentContactId}/memo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notes })
        })
        .then(response => response.json())
        .then(data => {
            if (data.message) {
                memoModal.style.display = 'none';
                loadContacts(document.getElementById('search_query').value);
            } else {
                alert('메모 저장에 실패했습니다.');
            }
        });
    });

    // Initial load
    loadContacts();
});
