/**
 * public/js/dashboard.js - Dashboard Page Logic
 *
 * Fetches aggregate totals and GROUP BY appointments-per-doctor summary
 * from GET /api/dashboard/stats.
 */

document.addEventListener('DOMContentLoaded', loadDashboardStats);

async function loadDashboardStats() {
  const totalPatientsEl = document.getElementById('total-patients');
  const totalDoctorsEl = document.getElementById('total-doctors');
  const totalAppointmentsEl = document.getElementById('total-appointments');
  const tableBody = document.getElementById('doctor-stats-body');

  try {
    const data = await apiRequest('/api/dashboard/stats');

    totalPatientsEl.textContent = data.totals.patients;
    totalDoctorsEl.textContent = data.totals.doctors;
    totalAppointmentsEl.textContent = data.totals.appointments;

    if (!data.appointmentsPerDoctor || data.appointmentsPerDoctor.length === 0) {
      tableBody.innerHTML =
        '<tr><td colspan="6" class="empty-state">No doctor records found.</td></tr>';
      return;
    }

    tableBody.innerHTML = data.appointmentsPerDoctor
      .map(
        (row) => `
          <tr>
            <td><strong>${escapeHtml(row.doctor_name)}</strong></td>
            <td>${escapeHtml(row.specialization)}</td>
            <td><strong>${row.total_appointments}</strong></td>
            <td>${row.scheduled_count || 0}</td>
            <td>${row.completed_count || 0}</td>
            <td>${row.cancelled_count || 0}</td>
          </tr>
        `
      )
      .join('');
  } catch (err) {
    showToast(err.message, 'error');
    tableBody.innerHTML =
      '<tr><td colspan="6" class="empty-state">Failed to load dashboard data.</td></tr>';
  }
}

