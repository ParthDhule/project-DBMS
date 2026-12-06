/**
 * public/js/doctors.js - Doctors CRUD & Search Logic
 */

let doctorsCache = [];

document.addEventListener('DOMContentLoaded', () => {
  loadDoctors();

  const addForm = document.getElementById('add-doctor-form');
  const editForm = document.getElementById('edit-doctor-form');
  const searchInput = document.getElementById('doctor-search');
  const closeModalBtn = document.getElementById('close-doctor-modal');
  const cancelModalBtn = document.getElementById('cancel-doctor-modal');

  addForm.addEventListener('submit', handleAddDoctor);
  editForm.addEventListener('submit', handleEditDoctor);
  searchInput.addEventListener('input', (e) => loadDoctors(e.target.value));
  closeModalBtn.addEventListener('click', closeDoctorModal);
  cancelModalBtn.addEventListener('click', closeDoctorModal);
});

function validateDoctorInput(payload) {
  if (!payload.name.trim()) return 'Doctor name is required.';
  if (!payload.specialization.trim()) return 'Specialization is required.';
  if (!validatePhone(payload.phone)) {
    return 'Please enter a valid 10 to 15 digit phone number.';
  }
  if (!validateEmail(payload.email)) return 'Please enter a valid email address.';
  return null;
}

async function loadDoctors(search = '') {
  const tableBody = document.getElementById('doctors-table-body');
  try {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const doctors = await apiRequest(`/api/doctors${query}`);
    doctorsCache = doctors;

    if (doctors.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="6" class="empty-state">No doctor records found.</td></tr>';
      return;
    }

    tableBody.innerHTML = doctors
      .map(
        (d) => `
          <tr>
            <td>${d.doctor_id}</td>
            <td><strong>${escapeHtml(d.name)}</strong></td>
            <td>${escapeHtml(d.specialization)}</td>
            <td>${escapeHtml(d.phone)}</td>
            <td>${escapeHtml(d.email)}</td>
            <td>
              <div class="actions-cell">
                <button type="button" class="btn btn-sm btn-edit" onclick="openDoctorModal(${d.doctor_id})">Edit</button>
                <button type="button" class="btn btn-sm btn-delete" onclick="deleteDoctor(${d.doctor_id}, '${escapeHtml(d.name)}')">Delete</button>
              </div>
            </td>
          </tr>
        `
      )
      .join('');
  } catch (err) {
    showToast(err.message, 'error');
    tableBody.innerHTML =
      '<tr><td colspan="6" class="empty-state">Error loading doctors.</td></tr>';
  }
}

async function handleAddDoctor(e) {
  e.preventDefault();

  const payload = {
    name: document.getElementById('doctor-name').value,
    specialization: document.getElementById('doctor-specialization').value,
    phone: document.getElementById('doctor-phone').value,
    email: document.getElementById('doctor-email').value,
  };

  const error = validateDoctorInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest('/api/doctors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    e.target.reset();
    loadDoctors(document.getElementById('doctor-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openDoctorModal(doctorId) {
  const doctor = doctorsCache.find((d) => d.doctor_id === doctorId);
  if (!doctor) return;

  document.getElementById('edit-doctor-id').value = doctor.doctor_id;
  document.getElementById('edit-doctor-name').value = doctor.name;
  document.getElementById('edit-doctor-specialization').value = doctor.specialization;
  document.getElementById('edit-doctor-phone').value = doctor.phone;
  document.getElementById('edit-doctor-email').value = doctor.email;

  document.getElementById('edit-doctor-modal').classList.add('open');
}

function closeDoctorModal() {
  document.getElementById('edit-doctor-modal').classList.remove('open');
}

async function handleEditDoctor(e) {
  e.preventDefault();

  const id = document.getElementById('edit-doctor-id').value;
  const payload = {
    name: document.getElementById('edit-doctor-name').value,
    specialization: document.getElementById('edit-doctor-specialization').value,
    phone: document.getElementById('edit-doctor-phone').value,
    email: document.getElementById('edit-doctor-email').value,
  };

  const error = validateDoctorInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest(`/api/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    closeDoctorModal();
    loadDoctors(document.getElementById('doctor-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteDoctor(doctorId, doctorName) {
  const confirmed = confirm(
    `Are you sure you want to delete "${doctorName}"? All their appointments will also be deleted.`
  );
  if (!confirmed) return;

  try {
    const res = await apiRequest(`/api/doctors/${doctorId}`, {
      method: 'DELETE',
    });
    showToast(res.message, 'success');
    loadDoctors(document.getElementById('doctor-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

