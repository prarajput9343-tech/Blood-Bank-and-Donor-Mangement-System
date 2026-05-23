const API_URL = "http://127.0.0.1:5000";

// --- 1. MODALS OPEN/CLOSE LOGIC ---
document.getElementById('opt-add-donor').onclick = () => document.getElementById('modal-add-donor').style.display = "block";
document.getElementById('opt-patient').onclick = () => document.getElementById('modal-patient-request').style.display = "block";
document.getElementById('opt-search-blood').onclick = () => document.getElementById('modal-search-blood').style.display = "block";

// Donor List Button Click
document.getElementById('opt-view-donors').onclick = function() {
    document.getElementById('modal-view-donors').style.display = "block";
    loadDonors(); // Niche wala function call hoga
};

// Patient Request List Button Click
document.getElementById('opt-blood-request').onclick = function() {
    document.getElementById('modal-blood-requests').style.display = "block";
    loadRequests(); // Niche wala function call hoga
};

// Close Buttons (X) logic
document.querySelectorAll('.close-btn').forEach(btn => {
    btn.onclick = function() {
        const modalId = this.getAttribute('data-modal');
        document.getElementById(modalId).style.display = "none";
    };
});

// --- 2. LIST LOAD FUNCTIONS (With Table & Delete) ---

// Donor List Table
async function loadDonors() {
    const container = document.getElementById('donor-list');
    container.innerHTML = "Fetching Data...";
    try {
        const res = await fetch(`${API_URL}/get-donors`);
        const data = await res.json();
        if(data.length === 0) return container.innerHTML = "No Donors Registered.";
        
        let html = `<table><tr><th>Name</th><th>Blood</th><th>DOB</th><th>City</th><th>Mobile</th><th>Action</th></tr>`;
        data.forEach(d => {
            html += `<tr>
                <td>${d.name}</td>
                <td>${d.bloodGroup}</td>
                <td>${d.dob}</td>
                <td>${d.city}</td>
                <td>${d.mobile}</td>
                <td><button class="delete-btn" onclick="deleteRecord('donor', ${d.id})">Delete</button></td>
            </tr>`;
        });
        container.innerHTML = html + "</table>";
    } catch(err) { container.innerHTML = "Error loading list."; }
}

// Patient Request Table
async function loadRequests() {
    const container = document.getElementById('request-list');
    container.innerHTML = "Fetching Data...";
    try {
        const res = await fetch(`${API_URL}/get-requests`);
        const data = await res.json();
        if(data.length === 0) return container.innerHTML = "No Requests Found.";
        
        let html = `<table><tr><th>Patient</th><th>Blood</th><th>Units</th><th>Mobile</th></tr>`;
        data.forEach(r => {
            html += `<tr><td>${r.patient_name}</td><td>${r.bloodGroup}</td><td>${r.units}</td><td>${r.mobile}</td></tr>`;
        });
        container.innerHTML = html + "</table>";
    } catch(err) { container.innerHTML = "Error loading requests."; }
}

// --- 3. DELETE FUNCTION ---
async function deleteRecord(type, id) {
    if(confirm("Kya aap sach mein ise delete karna chahte hain?")) {
        const endpoint = type === 'donor' ? `/delete-donor/${id}` : `/delete-request/${id}`;
        const res = await fetch(API_URL + endpoint, { method: 'DELETE' });
        const result = await res.json();
        alert(result.message);
        if(type === 'donor') loadDonors(); else loadRequests();
    }
}

// --- 4. FORM SUBMISSIONS ---

// Donor Form
document.getElementById('donor-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('name').value,
        mobile: document.getElementById('mobile').value,
        dob: document.getElementById('dob').value,
        city: document.getElementById('city').value,
        address: document.getElementById('address').value,
        bloodGroup: document.getElementById('blood-group').value
    };
    const res = await fetch(`${API_URL}/add-donor`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
    alert((await res.json()).message);
    e.target.reset();
};

// Patient Form
document.getElementById('patient-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
        patient_name: document.getElementById('patient-name').value,
        age: document.getElementById('patient-age').value,
        mobile: document.getElementById('patient-mobile').value,
        address: document.getElementById('patient-address').value,
        bloodGroup: document.getElementById('patient-blood-group').value,
        units: document.getElementById('patient-units').value
    };
    const res = await fetch(`${API_URL}/add-request`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
    alert((await res.json()).message);
    e.target.reset();
};

// --- 5. SEARCH LOGIC (Table Format) ---
document.getElementById('search-blood-btn').onclick = async () => {
    const bg = document.getElementById('search-blood-select').value;
    const resultDiv = document.getElementById('search-blood-results');
    if (!bg) return alert("Pehle Blood Group select karein!");

    resultDiv.innerHTML = "Searching...";
    const res = await fetch(`${API_URL}/get-donors?bg=${encodeURIComponent(bg)}`);
    const data = await res.json();

    if (data.length === 0) return resultDiv.innerHTML = "<p>Koi donor nahi mila.</p>";

    let html = `<table><tr><th>Name</th><th>Blood</th><th>City</th><th>Mobile</th></tr>`;
    data.forEach(d => {
        html += `<tr><td>${d.name}</td><td>${d.bloodGroup}</td><td>${d.city}</td><td>${d.mobile}</td></tr>`;
    });
    resultDiv.innerHTML = html + "</table>";
};

// Logout Button
document.getElementById('btn-extra').onclick = () => window.location.href = 'index.html';