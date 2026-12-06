/**
 * public/js/patients.js - Patients CRUD & Search Logic
 */

let patientsCache = [];

document.addEventListener('DOMContentLoaded', () => {
  loadPatients();

  const addForm = document.getElementById('add-patient-form');
  const editForm = document.getElementById('edit-patient-form');
  const searchInput = document.getElementById('patient-search');
  const closeModalBtn = document.getElementById('close-patient-modal');
  const cancelModalBtn = document.getElementById('cancel-patient-modal');

  addForm.addEventListener('submit', handleAddPatient);
  editForm.addEventListener('submit', handleEditPatient);
  searchInput.addEventListener('input', (e) => loadPatients(e.target.value));
  closeModalBtn.addEventListener('click', closePatientModal);
  cancelModalBtn.addEventListener('click', closePatientModal);
});

function validatePatientInput(payload) {
  if (!payload.name.trim()) return 'Patient name is required.';
  if (!validateAge(payload.age)) return 'Age must be a whole number between 0 and 120.';
  if (!['Male', 'Female', 'Other'].includes(payload.gender)) {
    return 'Please select a valid gender.';
  }
  if (!validatePhone(payload.phone)) {
    return 'Please enter a valid 10 to 15 digit phone number.';
  }
  if (!payload.address.trim()) return 'Address is required.';
  return null;
}

async function loadPatients(search = '') {
  const tableBody = document.getElementById('patients-table-body');
  try {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const patients = await apiRequest(`/api/patients${query}`);
    patientsCache = patients;

    if (patients.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="7" class="empty-state">No patient records found.</td></tr>';
      return;
    }

    tableBody.innerHTML = patients
      .map(
        (p) => `
          <tr>
            <td>${p.patient_id}</td>
            <td><strong>${escapeHtml(p.name)}</strong></td>
            <td>${p.age}</td>
            <td>${escapeHtml(p.gender)}</td>
            <td>${escapeHtml(p.phone)}</td>
            <td>${escapeHtml(p.address)}</td>
            <td>
              <div class="actions-cell">
                <button type="button" class="btn btn-sm btn-edit" onclick="openPatientModal(${p.patient_id})">Edit</button>
                <button type="button" class="btn btn-sm btn-delete" onclick="deletePatient(${p.patient_id}, '${escapeHtml(p.name)}')">Delete</button>
              </div>
            </td>
          </tr>
        `
      )
      .join('');
  } catch (err) {
    showToast(err.message, 'error');
    tableBody.innerHTML =
      '<tr><td colspan="7" class="empty-state">Error loading patients.</td></tr>';
  }
}

async function handleAddPatient(e) {
  e.preventDefault();

  const payload = {
    name: document.getElementById('patient-name').value,
    age: document.getElementById('patient-age').value,
    gender: document.getElementById('patient-gender').value,
    phone: document.getElementById('patient-phone').value,
    address: document.getElementById('patient-address').value,
  };

  const error = validatePatientInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest('/api/patients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    e.target.reset();
    loadPatients(document.getElementById('patient-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openPatientModal(patientId) {
  const patient = patientsCache.find((p) => p.patient_id === patientId);
  if (!patient) return;

  document.getElementById('edit-patient-id').value = patient.patient_id;
  document.getElementById('edit-patient-name').value = patient.name;
  document.getElementById('edit-patient-age').value = patient.age;
  document.getElementById('edit-patient-gender').value = patient.gender;
  document.getElementById('edit-patient-phone').value = patient.phone;
  document.getElementById('edit-patient-address').value = patient.address;

  document.getElementById('edit-patient-modal').classList.add('open');
}

function closePatientModal() {
  document.getElementById('edit-patient-modal').classList.remove('open');
}

async function handleEditPatient(e) {
  e.preventDefault();

  const id = document.getElementById('edit-patient-id').value;
  const payload = {
    name: document.getElementById('edit-patient-name').value,
    age: document.getElementById('edit-patient-age').value,
    gender: document.getElementById('edit-patient-gender').value,
    phone: document.getElementById('edit-patient-phone').value,
    address: document.getElementById('edit-patient-address').value,
  };

  const error = validatePatientInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest(`/api/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    closePatientModal();
    loadPatients(document.getElementById('patient-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deletePatient(patientId, patientName) {
  const confirmed = confirm(
    `Are you sure you want to delete patient "${patientName}"? All their appointments will also be deleted.`
  );
  if (!confirmed) return;

  try {
    const res = await apiRequest(`/api/patients/${patientId}`, {
      method: 'DELETE',
    });
    showToast(res.message, 'success');
    loadPatients(document.getElementById('patient-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

