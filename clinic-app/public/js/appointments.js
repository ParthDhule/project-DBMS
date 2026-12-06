/**
 * public/js/appointments.js - Appointments CRUD, Dropdowns & Search Logic
 */

let appointmentsCache = [];

document.addEventListener('DOMContentLoaded', () => {
  loadDropdownOptions();
  loadAppointments();

  const addForm = document.getElementById('add-appointment-form');
  const editForm = document.getElementById('edit-appointment-form');
  const searchInput = document.getElementById('appointment-search');
  const closeModalBtn = document.getElementById('close-appointment-modal');
  const cancelModalBtn = document.getElementById('cancel-appointment-modal');

  addForm.addEventListener('submit', handleAddAppointment);
  editForm.addEventListener('submit', handleEditAppointment);
  searchInput.addEventListener('input', (e) => loadAppointments(e.target.value));
  closeModalBtn.addEventListener('click', closeAppointmentModal);
  cancelModalBtn.addEventListener('click', closeAppointmentModal);
});

async function loadDropdownOptions() {
  try {
    const [patients, doctors] = await Promise.all([
      apiRequest('/api/patients'),
      apiRequest('/api/doctors'),
    ]);

    const patientSelects = [
      document.getElementById('appointment-patient'),
      document.getElementById('edit-appointment-patient'),
    ];
    const doctorSelects = [
      document.getElementById('appointment-doctor'),
      document.getElementById('edit-appointment-doctor'),
    ];

    patientSelects.forEach((select) => {
      select.innerHTML = '<option value="">Select Patient</option>';
      patients.forEach((p) => {
        const option = document.createElement('option');
        option.value = p.patient_id;
        option.textContent = `${p.name} (ID: ${p.patient_id})`;
        select.appendChild(option);
      });
    });

    doctorSelects.forEach((select) => {
      select.innerHTML = '<option value="">Select Doctor</option>';
      doctors.forEach((d) => {
        const option = document.createElement('option');
        option.value = d.doctor_id;
        option.textContent = `${d.name} - ${d.specialization}`;
        select.appendChild(option);
      });
    });
  } catch (err) {
    showToast('Failed to load patient/doctor dropdowns.', 'error');
  }
}

function validateAppointmentInput(payload) {
  if (!payload.patient_id) return 'Please select a patient.';
  if (!payload.doctor_id) return 'Please select a doctor.';
  if (!payload.appointment_date) return 'Appointment date is required.';
  if (!payload.appointment_time) return 'Appointment time is required.';
  if (!payload.reason.trim()) return 'Reason for visit is required.';
  if (!['Scheduled', 'Completed', 'Cancelled'].includes(payload.status)) {
    return 'Please select a valid status.';
  }
  return null;
}

function getStatusBadgeClass(status) {
  if (status === 'Completed') return 'badge-completed';
  if (status === 'Cancelled') return 'badge-cancelled';
  return 'badge-scheduled';
}

async function loadAppointments(search = '') {
  const tableBody = document.getElementById('appointments-table-body');
  try {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const appointments = await apiRequest(`/api/appointments${query}`);
    appointmentsCache = appointments;

    if (appointments.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="8" class="empty-state">No appointments found.</td></tr>';
      return;
    }

    tableBody.innerHTML = appointments
      .map(
        (a) => `
          <tr>
            <td>${a.appointment_id}</td>
            <td><strong>${escapeHtml(a.patient_name)}</strong></td>
            <td>${escapeHtml(a.doctor_name)} <small style="color:#64748b;">(${escapeHtml(a.doctor_specialization)})</small></td>
            <td>${escapeHtml(a.appointment_date)}</td>
            <td>${escapeHtml((a.appointment_time || '').slice(0, 5))}</td>
            <td>${escapeHtml(a.reason)}</td>
            <td><span class="badge ${getStatusBadgeClass(a.status)}">${escapeHtml(a.status)}</span></td>
            <td>
              <div class="actions-cell">
                <button type="button" class="btn btn-sm btn-edit" onclick="openAppointmentModal(${a.appointment_id})">Edit</button>
                <button type="button" class="btn btn-sm btn-delete" onclick="deleteAppointment(${a.appointment_id})">Delete</button>
              </div>
            </td>
          </tr>
        `
      )
      .join('');
  } catch (err) {
    showToast(err.message, 'error');
    tableBody.innerHTML =
      '<tr><td colspan="8" class="empty-state">Error loading appointments.</td></tr>';
  }
}

async function handleAddAppointment(e) {
  e.preventDefault();

  const payload = {
    patient_id: document.getElementById('appointment-patient').value,
    doctor_id: document.getElementById('appointment-doctor').value,
    appointment_date: document.getElementById('appointment-date').value,
    appointment_time: document.getElementById('appointment-time').value,
    status: document.getElementById('appointment-status').value,
    reason: document.getElementById('appointment-reason').value,
  };

  const error = validateAppointmentInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    e.target.reset();
    loadAppointments(document.getElementById('appointment-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openAppointmentModal(appointmentId) {
  const appt = appointmentsCache.find((a) => a.appointment_id === appointmentId);
  if (!appt) return;

  document.getElementById('edit-appointment-id').value = appt.appointment_id;
  document.getElementById('edit-appointment-patient').value = appt.patient_id;
  document.getElementById('edit-appointment-doctor').value = appt.doctor_id;
  document.getElementById('edit-appointment-date').value = appt.appointment_date;
  document.getElementById('edit-appointment-time').value = (appt.appointment_time || '').slice(0, 5);
  document.getElementById('edit-appointment-status').value = appt.status;
  document.getElementById('edit-appointment-reason').value = appt.reason;

  document.getElementById('edit-appointment-modal').classList.add('open');
}

function closeAppointmentModal() {
  document.getElementById('edit-appointment-modal').classList.remove('open');
}

async function handleEditAppointment(e) {
  e.preventDefault();

  const id = document.getElementById('edit-appointment-id').value;
  const payload = {
    patient_id: document.getElementById('edit-appointment-patient').value,
    doctor_id: document.getElementById('edit-appointment-doctor').value,
    appointment_date: document.getElementById('edit-appointment-date').value,
    appointment_time: document.getElementById('edit-appointment-time').value,
    status: document.getElementById('edit-appointment-status').value,
    reason: document.getElementById('edit-appointment-reason').value,
  };

  const error = validateAppointmentInput(payload);
  if (error) {
    showToast(error, 'error');
    return;
  }

  try {
    const res = await apiRequest(`/api/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    showToast(res.message, 'success');
    closeAppointmentModal();
    loadAppointments(document.getElementById('appointment-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteAppointment(appointmentId) {
  const confirmed = confirm(
    `Are you sure you want to delete appointment #${appointmentId}?`
  );
  if (!confirmed) return;

  try {
    const res = await apiRequest(`/api/appointments/${appointmentId}`, {
      method: 'DELETE',
    });
    showToast(res.message, 'success');
    loadAppointments(document.getElementById('appointment-search').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

