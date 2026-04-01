// --- INIT LOCAL STORAGE DATA ---
if (!localStorage.getItem('gymMembers')) {
    localStorage.setItem('gymMembers', JSON.stringify([]));
}

// --- LOGIN SYSTEM ---
function loginAdmin() {
    const user = document.getElementById('adminUser').value;
    const pass = document.getElementById('adminPass').value;
    
    // Simple hardcoded auth for demonstration
    if (user === 'admin' && pass === '1234') {
        document.getElementById('loginOverlay').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'flex';
        document.body.style.alignItems = 'flex-start';
        updateDashboard();
        renderMembers();
        renderReminders();
    } else {
        document.getElementById('loginError').style.display = 'block';
    }
}

function logoutAdmin() {
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('loginOverlay').style.display = 'block';
    document.body.style.alignItems = 'center';
    document.getElementById('adminUser').value = '';
    document.getElementById('adminPass').value = '';
}

// --- TAB SWITCHING ---
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabId + 'Tab').classList.add('active');
}

// --- ADD MEMBER ---
document.getElementById('addMemberForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newMember = {
        id: Date.now(),
        name: document.getElementById('mName').value,
        phone: document.getElementById('mPhone').value,
        plan: parseInt(document.getElementById('mPlan').value),
        joinDate: document.getElementById('mJoinDate').value,
        dueDate: document.getElementById('mDueDate').value
    };

    const members = JSON.parse(localStorage.getItem('gymMembers'));
    members.push(newMember);
    localStorage.setItem('gymMembers', JSON.stringify(members));

    this.reset();
    updateDashboard();
    renderMembers();
    renderReminders();
    alert('Member Added Successfully!');
});

// --- DELETE MEMBER ---
function deleteMember(id) {
    if(confirm("Are you sure you want to delete this member?")) {
        let members = JSON.parse(localStorage.getItem('gymMembers'));
        members = members.filter(m => m.id !== id);
        localStorage.setItem('gymMembers', JSON.stringify(members));
        updateDashboard();
        renderMembers();
        renderReminders();
    }
}

// --- RENDER MEMBERS TABLE ---
function renderMembers() {
    const members = JSON.parse(localStorage.getItem('gymMembers'));
    const tbody = document.getElementById('memberTableBody');
    tbody.innerHTML = '';

    members.forEach(m => {
        tbody.innerHTML += `
            <tr>
                <td>${m.name}</td>
                <td>${m.phone}</td>
                <td>₹${m.plan}</td>
                <td>${m.dueDate}</td>
                <td>
                    <button class="action-btn btn-delete" onclick="deleteMember(${m.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

// --- DASHBOARD STATS & CHART ---
function updateDashboard() {
    const members = JSON.parse(localStorage.getItem('gymMembers'));
    
    const total = members.length;
    let revenue = 0;
    let basicCount = 0, stdCount = 0, eliteCount = 0;

    const today = new Date();
    today.setHours(0,0,0,0);
    let pendingCount = 0;

    members.forEach(m => {
        revenue += m.plan;
        if(m.plan === 1000) basicCount++;
        else if(m.plan === 2000) stdCount++;
        else if(m.plan === 3000) eliteCount++;

        const dueDate = new Date(m.dueDate);
        if(dueDate < today) pendingCount++;
    });

    document.getElementById('totalMembers').innerText = total;
    document.getElementById('activeMembers').innerText = total - pendingCount;
    document.getElementById('monthlyRevenue').innerText = `₹${revenue}`;
    document.getElementById('pendingPayments').innerText = pendingCount;

    // Update Chart Bars (Percentages relative to total members)
    setTimeout(() => {
        document.getElementById('barBasic').style.height = total ? `${(basicCount/total)*100}%` : '0%';
        document.getElementById('barStd').style.height = total ? `${(stdCount/total)*100}%` : '0%';
        document.getElementById('barElite').style.height = total ? `${(eliteCount/total)*100}%` : '0%';
    }, 500);
}

// --- PAYMENT REMINDER SYSTEM ---
function renderReminders() {
    const members = JSON.parse(localStorage.getItem('gymMembers'));
    const tbody = document.getElementById('reminderTableBody');
    tbody.innerHTML = '';

    const today = new Date();
    today.setHours(0,0,0,0);

    members.forEach(m => {
        const dueDate = new Date(m.dueDate);
        const diffTime = dueDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let statusText = '';
        let statusColor = '';
        
        if (diffDays < 0) {
            statusText = 'Overdue';
            statusColor = '#ff0055';
        } else if (diffDays <= 3) {
            statusText = `Due in ${diffDays} Days`;
            statusColor = '#ffcc00';
        }

        if (statusText !== '') {
            const waMessage = `Hi ${m.name}, your gym membership at The Unique Gym is ${statusText === 'Overdue' ? 'overdue' : 'due on ' + m.dueDate}. Please renew to continue your fitness journey.`;
            const waLink = `https://wa.me/91${m.phone}?text=${encodeURIComponent(waMessage)}`;

            tbody.innerHTML += `
                <tr>
                    <td>${m.name}</td>
                    <td>${m.dueDate}</td>
                    <td style="color:${statusColor}; font-weight:bold;">${statusText}</td>
                    <td>
                        <a href="${waLink}" target="_blank" class="action-btn btn-wa">
                            <i class="fab fa-whatsapp"></i> Remind
                        </a>
                    </td>
                </tr>
            `;
        }
    });
}