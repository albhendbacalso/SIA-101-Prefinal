const API_URL = 'https://semifinal-project.onrender.com/reservations';

const form = document.getElementById('reservationForm');
const reservationsDiv = document.getElementById('reservations');

let activeUpdateId = null;
let activeField = null;
let allReservations = [];

// ================= LOAD =================
async function loadReservations() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    allReservations = data;
    renderReservations(data);
  } catch (err) {
    alert('Failed to load reservations');
  }
}

// ================= RENDER =================
function renderReservations(data) {
  reservationsDiv.innerHTML = '';

  if (data.length === 0) {
    reservationsDiv.innerHTML = '<p>No reservations found.</p>';
    return;
  }

  data.forEach((r) => {
    reservationsDiv.innerHTML += `
      <div class="card">
        <p><strong>ID:</strong> ${r.id}</p>
        <p><strong>Name:</strong> ${r.name}</p>
        <p><strong>Email:</strong> ${r.email}</p>
        <p><strong>Date:</strong> ${r.date}</p>
        <p><strong>Time:</strong> ${r.time}</p>
        <p><strong>Service:</strong> ${r.service}</p>

        <button onclick="deleteReservation('${r.id}')">Delete</button>

        <div class="update-box">
          <button onclick="updateField('${r.id}', 'name')">Name</button>
          <button onclick="updateField('${r.id}', 'email')">Email</button>
          <button onclick="updateField('${r.id}', 'date')">Date</button>
          <button onclick="updateField('${r.id}', 'time')">Time</button>
          <button onclick="updateField('${r.id}', 'service')">Service</button>
        </div>

        ${
          activeUpdateId === r.id
            ? `
            <div class="update-form">
              <h4>Update ${activeField}</h4>

              ${
                activeField === 'date'
                  ? `<input id="updateInput" type="date">`
                  : activeField === 'time'
                  ? `<input id="updateInput" type="time">`
                  : `<input id="updateInput" type="text">`
              }

              <button onclick="submitUpdate('${
                r.id
              }', '${activeField}')">Save</button>
              <button onclick="cancelUpdate()">Cancel</button>
            </div>
            `
            : ''
        }
      </div>
    `;
  });
}

// ================= ADD (FIXED - NO HTML VALIDATION) =================
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('id').value.trim();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const service = document.getElementById('service').value.trim();

  // ✅ FORCE VALIDATION (WORKS 100%)
  if (!id || !name || !email || !date || !time || !service) {
    alert('All fields are required');
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, email, date, time, service }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || 'Error creating reservation');
      return;
    }

    form.reset();
    loadReservations();
  } catch (err) {
    alert('Server error');
  }
});

// ================= DELETE =================
async function deleteReservation(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || 'Delete failed');
      return;
    }

    alert('Reservation deleted');
    loadReservations();
  } catch (err) {
    alert('Delete request failed');
  }
}

// ================= UPDATE =================
function updateField(id, field) {
  activeUpdateId = id;
  activeField = field;
  loadReservations();
}

async function submitUpdate(id, field) {
  const value = document.getElementById('updateInput').value;

  if (!value) {
    alert('Please enter a value');
    return;
  }

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || 'Update failed');
      return;
    }

    activeUpdateId = null;
    activeField = null;

    loadReservations();
  } catch (err) {
    alert('Update request failed');
  }
}

function cancelUpdate() {
  activeUpdateId = null;
  activeField = null;
  loadReservations();
}

// ================= SEARCH BY ID =================
async function searchById() {
  const id = document.getElementById('searchIdInput').value.trim();

  if (!id) {
    loadReservations();
    return;
  }

  try {
    const res = await fetch(`${API_URL}/${id}`);
    const data = await res.json();

    if (!res.ok) {
      alert(data.message || 'Reservation not found');
      return;
    }

    renderReservations([data]);
  } catch (err) {
    alert('Error connecting to server');
  }
}

// ================= INIT =================
loadReservations();
