// dashboard/static/dashboard/js/ui.js
function getLocationColor(location) {
  if (location === "jakarta") return "bg-blue-100 text-blue-800";
  if (location === "surabaya") return "bg-green-100 text-green-800";
  if (location === "bandung") return "bg-purple-100 text-purple-800";
  return "bg-gray-100 text-gray-800";
}
function getStatusColor(status) {
  if (status === "excellent") return "bg-green-100 text-green-800";
  if (status === "good") return "bg-yellow-100 text-yellow-800";
  if (status === "needs-improvement") return "bg-red-100 text-red-800";
  return "bg-gray-100 text-gray-800";
}
function getStatusText(status) {
  if (status === "excellent") return "Excellent";
  if (status === "good") return "Good";
  if (status === "needs-improvement") return "Needs Improvement";
  return "Unknown";
}

const totalModules = (window.contextModules || []).length || 1; // avoid /0

// --- NEW: table state ---
const tableState = {
  sortKey: null,        // e.g. "name", "avgScore"
  sortDir: "asc",       // "asc" | "desc"
  page: 1,              // 1-based
  pageSize: 20          // default matches HTML <select>
};

function setSort(nextKey) {
  if (tableState.sortKey === nextKey) {
    tableState.sortDir = (tableState.sortDir === "asc") ? "desc" : "asc";
  } else {
    tableState.sortKey = nextKey;
    tableState.sortDir = "asc";
  }
  tableState.page = 1; // reset to first page when sorting changes
  renderStudentTable();
}

function setPageSize(size) {
  tableState.pageSize = Number(size) || 20;
  tableState.page = 1;
  renderStudentTable();
}

function goToPage(n) {
  tableState.page = n;
  renderStudentTable();
}

function compareValues(a, b, key) {
  const va = a[key];
  const vb = b[key];
  // number-ish keys
  if (["attendance","assignments","avgScore"].includes(key)) {
    const na = Number(va) || 0;
    const nb = Number(vb) || 0;
    return na - nb;
  }
  // strings (name, email, location, status)
  return String(va ?? "").localeCompare(String(vb ?? ""), undefined, { sensitivity: "base" });
}

function renderPager(total, page, totalPages) {
  const pager = document.getElementById("pager");
  const info = document.getElementById("pageInfo");
  if (!pager || !info) return;

  const start = total ? ( (page - 1) * tableState.pageSize + 1 ) : 0;
  const end   = Math.min(page * tableState.pageSize, total);
  info.textContent = `Showing ${start}-${end} of ${total}`;

  const btn = (label, disabled, handler, isActive=false) => `
    <button
      class="px-3 py-1 rounded-lg border ${isActive ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}"
      ${disabled ? 'disabled' : `onclick="${handler}"`}
    >${label}</button>
  `;

  // windowed page numbers (max 7)
  const windowSize = 7;
  let startPage = Math.max(1, page - Math.floor(windowSize/2));
  let endPage = Math.min(totalPages, startPage + windowSize - 1);
  startPage = Math.max(1, Math.min(startPage, endPage - windowSize + 1));

  let numbers = "";
  for (let p = startPage; p <= endPage; p++) {
    numbers += btn(p, false, `goToPage(${p})`, p === page);
  }

  pager.innerHTML =
    btn("« First", page === 1, "goToPage(1)") +
    btn("‹ Prev",  page === 1, `goToPage(${page-1})`) +
    numbers +
    btn("Next ›",  page === totalPages || totalPages===0, `goToPage(${page+1})`) +
    btn("Last »",  page === totalPages || totalPages===0, `goToPage(${totalPages})`);
}

// --- UPDATED: renderStudentTable() to support sort + paginate ---
function renderStudentTable() {
  const tbody = document.getElementById("studentTableBody");
  if (!tbody) return;

  const searchTerm = (document.getElementById("studentSearch")?.value || "").toLowerCase();
  const locationFilter = document.getElementById("studentLocationFilter")?.value || "all";
  const performanceFilter = document.getElementById("performanceFilter")?.value || "all";

  let filtered = (window.contextStudents || []).filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm) || s.email.toLowerCase().includes(searchTerm);
    const matchesLoc = locationFilter === "all" || s.location === locationFilter;
    const matchesPerf = performanceFilter === "all" || s.status === performanceFilter;
    return matchesSearch && matchesLoc && matchesPerf;
  });

  // sort (if any)
  if (tableState.sortKey) {
    const key = tableState.sortKey;
    const dir = tableState.sortDir === "asc" ? 1 : -1;
    filtered = filtered.slice().sort((a, b) => compareValues(a, b, key) * dir);
  }

  // pagination
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / tableState.pageSize));
  if (tableState.page > totalPages) tableState.page = totalPages;
  const startIdx = (tableState.page - 1) * tableState.pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + tableState.pageSize);

  // rows
  const rowsHtml = pageRows.map(s => `
    <tr class="hover:bg-gray-50">
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center">
          <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
            ${s.name.split(" ").map(n => n[0]).join("")}
          </div>
          <div class="ml-4">
            <div class="text-sm font-medium text-gray-900">${s.name}</div>
            <div class="text-sm text-gray-500">${s.email}</div>
          </div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getLocationColor(s.location)}">
          ${s.location.charAt(0).toUpperCase() + s.location.slice(1)}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${s.attendance}/${totalModules}</div>
        <div class="w-full bg-gray-200 rounded-full h-1 mt-1">
          <div class="bg-green-500 h-1 rounded-full" style="width:${(s.attendance/totalModules)*100}%"></div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="text-sm font-medium text-gray-900">${s.assignments}/${totalModules}</div>
        <div class="w-full bg-gray-200 rounded-full h-1 mt-1">
          <div class="bg-blue-500 h-1 rounded-full" style="width:${(s.assignments/totalModules)*100}%"></div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="text-sm font-medium ${s.avgScore>=85?'text-green-600':(s.avgScore>=70?'text-yellow-600':'text-red-600')}">${s.avgScore}</span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(s.status)}">${getStatusText(s.status)}</span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="viewStudentDetails(${s.id})">View Details</button>
      </td>
    </tr>
  `).join("");

  tbody.innerHTML = rowsHtml;

  // update pager/footer
  renderPager(total, tableState.page, totalPages);

  // update header sort indicators (▲▼)
  document.querySelectorAll('thead th[data-sort]').forEach(th => {
    th.setAttribute('aria-sort', 'none');
    th.querySelector('.sort-caret')?.remove();
  });
  if (tableState.sortKey) {
    const th = document.querySelector(`thead th[data-sort="${tableState.sortKey}"]`);
    if (th) {
      th.setAttribute('aria-sort', tableState.sortDir === 'asc' ? 'ascending' : 'descending');
      const caret = document.createElement('span');
      caret.className = 'sort-caret ml-1';
      caret.textContent = tableState.sortDir === 'asc' ? '▲' : '▼';
      th.appendChild(caret);
    }
  }
}


function viewStudentDetails(studentId) {
  const s = (window.contextStudents || []).find(x => x.id === studentId);
  if (!s) return;
  document.getElementById("modalStudentName").textContent = s.name;

  // Generate per-module quick summary
  const progress = (window.contextProgress || {})[s.id] || [];
  let moduleCards = (window.contextModules || []).map(m => {
    const pm = progress.find(x => x.module_id === m.id) || {};
    const attended = !!pm.attended;
    const submitted = !!pm.submitted;
    const score = typeof pm.score === "number" ? pm.score : null;

    return `
      <div class="flex items-center justify-between p-3 ${attended ? 'bg-green-50':'bg-gray-50'} rounded-lg">
        <div class="flex-1">
          <span class="text-sm font-medium">${m.name}</span>
          <div class="text-xs text-gray-500">
            ${attended ? '✓ Attended' : '✗ Absent'} |
            ${submitted ? `Assignment: ${score}` : 'No Assignment'}
          </div>
        </div>
        <div class="text-right">
          ${
            attended
              ? `<span class="text-xs ${submitted?'bg-green-100 text-green-800':'bg-yellow-100 text-yellow-800'} px-2 py-1 rounded-full">
                  ${submitted ? '✓ Complete' : '⏳ Pending'}
                </span>`
              : `<span class="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">⭕ Missed</span>`
          }
        </div>
      </div>`;
  }).join("");

  document.getElementById("modalContent").innerHTML = `
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="font-medium text-gray-900 mb-2">Contact Information</h4>
          <p class="text-sm text-gray-600">Email: ${s.email}</p>
          <p class="text-sm text-gray-600">Location: ${s.location.charAt(0).toUpperCase()+s.location.slice(1)}</p>
          <p class="text-sm text-gray-600">Student ID: #${String(s.id).padStart(4,'0')}</p>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="font-medium text-gray-900 mb-2">Attendance Summary</h4>
          <p class="text-sm text-gray-600">Modules Attended: ${s.attendance}/${totalModules}</p>
          <p class="text-sm text-gray-600">Attendance Rate: ${((s.attendance/totalModules)*100).toFixed(1)}%</p>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="font-medium text-gray-900 mb-2">Assignment Summary</h4>
          <p class="text-sm text-gray-600">Submitted: ${s.assignments}/${totalModules}</p>
          <p class="text-sm text-gray-600">Average Score: ${s.avgScore}</p>
        </div>
      </div>

      <div>
        <h4 class="font-medium text-gray-900 mb-4">Module-by-Module Performance</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${moduleCards}
        </div>
      </div>
    </div>
  `;

  const modal = document.getElementById("studentModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal() {
  const modal = document.getElementById("studentModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function updateLastUpdated() {
  const el = document.getElementById("lastUpdated");
  if (el) el.textContent = new Date().toLocaleString();
}

function activateTab(tabName) {
  document.querySelectorAll(".tab-content").forEach(c => c.classList.add("hidden"));
  document.getElementById(`${tabName}Content`).classList.remove("hidden");

  document.querySelectorAll(".tab-button").forEach(b => {
    b.classList.remove("active","border-blue-500","text-blue-600");
    b.classList.add("border-transparent","text-gray-500");
  });
  const active = document.getElementById(`${tabName}Tab`);
  if (active) {
    active.classList.add("active","border-blue-500","text-blue-600");
    active.classList.remove("border-transparent","text-gray-500");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateLastUpdated();
  // hydrate JSON context (inserted below in index.html)
  renderStudentTable();

  // filters
  document.getElementById("studentSearch")?.addEventListener("input", renderStudentTable);
  document.getElementById("studentLocationFilter")?.addEventListener("change", renderStudentTable);
  document.getElementById("performanceFilter")?.addEventListener("change", renderStudentTable);

  // tabs
  document.querySelectorAll(".tab-button").forEach(btn => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

    // NEW: header sorting
  document.querySelectorAll('thead th[data-sort]').forEach(th => {
    th.addEventListener('click', () => setSort(th.dataset.sort));
  });

  // NEW: page size
  document.getElementById("pageSize")?.addEventListener("change", (e) => setPageSize(e.target.value));
});

// --- Robust close handlers (button span, backdrop, ESC) ---
document.addEventListener("click", (e) => {
  // Close if clicking any descendant of element with [data-close-modal]
  if (e.target.closest && e.target.closest("[data-close-modal]")) {
    closeModal();
    return;
  }
  // Close if clicking on the backdrop itself
  const modal = document.getElementById("studentModal");
  if (modal && e.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});
