// dashboard/static/dashboard/js/data.js
// Copy of the sample data from HTML so charts & UI can consume it.
window.contextModules = JSON.parse(document.getElementById("modules-json")?.textContent || "[]");
window.contextStudents = JSON.parse(document.getElementById("students-json")?.textContent || "[]");
window.contextLocations = JSON.parse(document.getElementById("locations-json")?.textContent || "[]");
window.contextTotals = JSON.parse(document.getElementById("totals-json")?.textContent || "{}");

// after DOMContentLoaded
var p = document.getElementById("progress-json");
window.contextProgress = p ? JSON.parse(p.textContent) : {};