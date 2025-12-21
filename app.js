const STORAGE_KEY = "assignmentTracker_responsive_v1";
let assignments = [];
let currentView = "table";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function generateId() {
  return "a_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDateCard(d) {
  const parts = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "2-digit",
  }).formatToParts(d);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";

  return `
    <div class="date-weekday">${weekday}</div>
    <div class="date-day">${day}</div>
    <div class="date-monthyear">${month} ${year}</div>
  `;
}

function computeDaysLeft(dueDateStr) {
  if (!dueDateStr) return "";
  const today = new Date();
  const due = new Date(dueDateStr + "T00:00:00");
  const diffMs = due.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function statusClass(status) {
  return (status || "").trim().replace(/\s+/g, "_");
}

function setView(view) {
  currentView = view;
  const isTable = view === "table";

  document.getElementById("viewTableBtn").classList.toggle("active", isTable);
  document.getElementById("viewCardsBtn").classList.toggle("active", !isTable);

  document.getElementById("tableView").style.display = isTable ? "block" : "none";
  document.getElementById("cardsView").style.display = isTable ? "none" : "block";
}

function getSortedAssignments() {
  return [...assignments].sort((a, b) => {
    const ca = (a.className || "").localeCompare(b.className || "");
    if (ca !== 0) return ca;
    return (a.assignment || "").localeCompare(b.assignment || "");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("todayCard").innerHTML = formatDateCard(new Date());
  assignments = loadFromStorage();

  document.getElementById("assignmentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    saveFromForm();
  });

  document.getElementById("clearBtn").addEventListener("click", clearForm);
  document.getElementById("viewTableBtn").addEventListener("click", () => setView("table"));
  document.getElementById("viewCardsBtn").addEventListener("click", () => setView("cards"));

  renderAll();

  if (window.matchMedia("(max-width: 520px)").matches) setView("cards");
  else setView("table");
});

function clearForm() {
  document.getElementById("assignmentId").value = "";
  document.getElementById("className").value = "";
  document.getElementById("assignmentName").value = "";
  document.getElementById("status").value = "";
  document.getElementById("dueDate").value = "";
}

function saveFromForm() {
  const id = document.getElementById("assignmentId").value || null;
  const className = document.getElementById("className").value.trim();
  const assignmentName = document.getElementById("assignmentName").value.trim();
  const status = document.getElementById("status").value;
  const dueDate = document.getElementById("dueDate").value || null;

  if (!className || !assignmentName) {
    alert("Please enter both Class and Assignment.");
    return;
  }

  if (id) {
    const idx = assignments.findIndex((a) => a.id === id);
    if (idx !== -1) {
      assignments[idx] = {
        ...assignments[idx],
        className,
        assignment: assignmentName,
        status,
        dueDate,
      };
    }
  } else {
    assignments.push({
      id: generateId(),
      className,
      assignment: assignmentName,
      status,
      dueDate,
    });
  }

  saveToStorage(assignments);
  clearForm();
  renderAll();
}

function editAssignment(id) {
  const a = assignments.find((x) => x.id === id);
  if (!a) return;

  document.getElementById("assignmentId").value = a.id;
  document.getElementById("className").value = a.className || "";
  document.getElementById("assignmentName").value = a.assignment || "";
  document.getElementById("status").value = a.status || "";
  document.getElementById("dueDate").value = a.dueDate || "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteAssignment(id) {
  if (!confirm("Delete this assignment?")) return;
  assignments = assignments.filter((a) => a.id !== id);
  saveToStorage(assignments);
  renderAll();
}

function renderAll() {
  renderTable();
  renderCards();
  updateSummary();
  renderDonut();
  renderClassBars();
}

function renderTable() {
  const tbody = document.getElementById("assignmentTableBody");
  tbody.innerHTML = "";

  const sorted = getSortedAssignments();
  if (sorted.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="7" style="padding:14px;color:#aa7b8d;font-weight:900;">No assignments yet — add one above ✨</td>`;
    tbody.appendChild(tr);
    return;
  }

  sorted.forEach((a, index) => {
    const dueStr = a.dueDate
      ? new Date(a.dueDate + "T00:00:00").toLocaleDateString()
      : "";
    const daysLeft = computeDaysLeft(a.dueDate);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(a.className)}</td>
      <td>${escapeHtml(a.assignment)}</td>
      <td><span class="chip status_${statusClass(a.status)}">${escapeHtml(a.status || "")}</span></td>
      <td>${escapeHtml(dueStr)}</td>
      <td>${daysLeft === "" ? "" : daysLeft}</td>
      <td></td>
    `;

    const actionsTd = tr.querySelector("td:last-child");

    const editBtn = document.createElement("button");
    editBtn.className = "pill-btn pill-edit";
    editBtn.textContent = "Edit";
    editBtn.type = "button";
    editBtn.addEventListener("click", () => editAssignment(a.id));

    const delBtn = document.createElement("button");
    delBtn.className = "pill-btn pill-delete";
    delBtn.textContent = "Delete";
    delBtn.type = "button";
    delBtn.addEventListener("click", () => deleteAssignment(a.id));

    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(delBtn);

    tbody.appendChild(tr);
  });
}

function renderCards() {
  const wrap = document.getElementById("assignmentCards");
  wrap.innerHTML = "";

  const sorted = getSortedAssignments();
  if (sorted.length === 0) {
    wrap.innerHTML = `<div class="empty-state">No assignments yet — add one above ✨</div>`;
    return;
  }

  sorted.forEach((a) => {
    const dueStr = a.dueDate
      ? new Date(a.dueDate + "T00:00:00").toLocaleDateString()
      : "—";
    const daysLeft = computeDaysLeft(a.dueDate);
    const daysText =
      daysLeft === ""
        ? "—"
        : daysLeft < 0
        ? `${daysLeft} (late)`
        : daysLeft;

    const card = document.createElement("div");
    card.className = "a-card";
    card.innerHTML = `
      <div class="a-top">
        <div>
          <div class="a-title">${escapeHtml(a.assignment)}</div>
          <div class="a-sub">${escapeHtml(a.className)}</div>
        </div>
        <div>
          <span class="chip status_${statusClass(a.status)}">${escapeHtml(a.status || "")}</span>
        </div>
      </div>

      <div class="a-meta">
        <div>
          <div class="k">Due Date</div>
          <div>${escapeHtml(dueStr)}</div>
        </div>
        <div>
          <div class="k">Days Left</div>
          <div>${escapeHtml(daysText)}</div>
        </div>
      </div>

      <div class="a-actions">
        <button class="pill-btn pill-edit" type="button">Edit</button>
        <button class="pill-btn pill-delete" type="button">Delete</button>
      </div>
    `;

    const [editBtn, delBtn] = card.querySelectorAll(".a-actions button");
    editBtn.addEventListener("click", () => editAssignment(a.id));
    delBtn.addEventListener("click", () => deleteAssignment(a.id));

    wrap.appendChild(card);
  });
}

function updateSummary() {
  const total = assignments.length;
  const complete = assignments.filter((a) => a.status === "Complete").length;
  const inProgress = assignments.filter((a) => a.status === "In Progress").length;
  const notStarted = assignments.filter((a) => a.status === "Not Started").length;
  const overdue = assignments.filter((a) => a.status === "Overdue").length;

  document.getElementById("totalAssignments").textContent = total;
  document.getElementById("completeCount").textContent = complete;
  document.getElementById("inProgressCount").textContent = inProgress;
  document.getElementById("notStartedCount").textContent = notStarted;
  document.getElementById("overdueCount").textContent = overdue;

  const pct = total === 0 ? 0 : Math.round((complete / total) * 100);
  document.getElementById("completionPercent").textContent = `Completion: ${pct}%`;
}

function renderDonut() {
  const container = document.getElementById("donutContainer");
  const total = assignments.length;
  const complete = assignments.filter((a) => a.status === "Complete").length;
  const pct = total === 0 ? 0 : Math.round((complete / total) * 100);

  const size = 190;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = (pct / 100) * c;

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Completion donut">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#f7d3df" stroke-width="${stroke}" />
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#f28cb7" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${progress} ${c - progress}"
        transform="rotate(-90 ${size / 2} ${size / 2})" />
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
        font-size="24" font-weight="900" fill="#4a3944">${pct}%</text>
    </svg>
  `;
}

function renderClassBars() {
  const container = document.getElementById("classBarContainer");
  const counts = {};

  for (const a of assignments) {
    const k = (a.className || "Unlabeled").trim() || "Unlabeled";
    counts[k] = (counts[k] || 0) + 1;
  }

  const labels = Object.keys(counts).sort((a, b) => a.localeCompare(b));
  const shown = labels.slice(0, 8);
  const values = shown.map((k) => counts[k]);
  const maxVal = Math.max(1, ...values);

  if (shown.length === 0) {
    container.innerHTML = `<div style="color:#aa7b8d;font-weight:800;">No class data yet</div>`;
    return;
  }

  const w = 320;
  const h = 210;
  const pad = { top: 10, right: 12, bottom: 34, left: 26 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const gap = 10;
  const barW = Math.max(12, (plotW - gap * (shown.length - 1)) / shown.length);

  let bars = "";
  for (let i = 0; i < shown.length; i++) {
    const v = values[i];
    const barH = Math.round((v / maxVal) * plotH);
    const x = pad.left + i * (barW + gap);
    const y = pad.top + (plotH - barH);
    const lab = shown[i].length > 8 ? shown[i].slice(0, 7) + "…" : shown[i];

    bars += `
      <rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="6" fill="#f28cb7" />
      <text x="${x + barW / 2}" y="${pad.top + plotH + 18}" text-anchor="middle" font-size="11" fill="#4a3944">
        ${escapeHtml(lab)}
      </text>
    `;
  }

  container.innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Assignments per class bar chart">
      <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${pad.left + plotW}" y2="${pad.top + plotH}"
        stroke="rgba(0,0,0,0.12)" />
      ${bars}
    </svg>
  `;
}
