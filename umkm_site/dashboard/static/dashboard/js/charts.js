// dashboard/static/dashboard/js/charts.js
document.addEventListener("DOMContentLoaded", () => {
  const locations = window.contextLocations || [];
  const modules = window.contextModules || [];

  // Location Performance (bar)
  const locEl = document.getElementById("locationChart");
  if (locEl && locations.length) {
    new Chart(locEl, {
      type: "bar",
      data: {
        labels: locations.map(l => l.name),
        datasets: [
          { label: "Attendance %", data: locations.map(l => l.attendance), backgroundColor: "#3B82F6", borderRadius: 4 },
          { label: "Assignment Rate %", data: locations.map(l => l.assign_rate), backgroundColor: "#10B981", borderRadius: 4 },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } },
    });
  }

  // Progress Overview (doughnut) — keep same sample split
  const progEl = document.getElementById("progressChart");
  if (progEl) {
    new Chart(progEl, {
      type: "doughnut",
      data: {
        labels: ["Excellent (>85)", "Good (70-85)", "Needs Improvement (<70)"],
        datasets: [{ data: [35, 58, 32], backgroundColor: ["#10B981", "#F59E0B", "#EF4444"], borderWidth: 0 }],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } },
    });
  }

  // Module Attendance (line)
  const modAttEl = document.getElementById("moduleAttendanceChart");
  if (modAttEl && modules.length) {
    new Chart(modAttEl, {
      type: "line",
      data: {
        labels: modules.map(m => `M${m.id}`),
        datasets: [{ label: "Attendance Rate", data: modules.map(m => m.attendance), borderColor: "#10B981", backgroundColor: "rgba(16,185,129,.1)", tension: 0.4, fill: true }],
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } },
    });
  }

  // Assignment by Module (bar)
  const assignEl = document.getElementById("assignmentChart");
  if (assignEl && modules.length) {
    new Chart(assignEl, {
      type: "bar",
      data: {
        labels: modules.map(m => `M${m.id}`),
        datasets: [{ label: "Assignment Submission Rate", data: modules.map(m => m.assignmentRate), backgroundColor: "#3B82F6", borderRadius: 4 }],
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } },
    });
  }

  // Location Comparison (radar)
  const locCompEl = document.getElementById("locationComparisonChart");
  if (locCompEl && locations.length) {
    new Chart(locCompEl, {
      type: "radar",
      data: {
        labels: ["Attendance", "Assignment Rate", "Avg Score", "Pre-Post Improvement", "Completion Rate"],
        datasets: [
          { label: "Jakarta", data: [89, 78, 81, 85, 82], borderColor: "#3B82F6", backgroundColor: "rgba(59,130,246,.1)", pointBackgroundColor: "#3B82F6" },
          { label: "Surabaya", data: [85, 71, 77, 78, 75], borderColor: "#10B981", backgroundColor: "rgba(16,185,129,.1)", pointBackgroundColor: "#10B981" },
          { label: "Bandung", data: [87, 69, 78, 80, 77], borderColor: "#8B5CF6", backgroundColor: "rgba(139,92,246,.1)", pointBackgroundColor: "#8B5CF6" },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 100 } } },
    });
  }
});
