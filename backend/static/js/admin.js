// ======================================================
// UI Utilities
// ======================================================
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// ======================================================
// Navigation
// ======================================================
const navBtns = $$(".nav-btn");
const sections = $$(".main-section");
navBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        sections.forEach(s => s.style.display = "none");
        document.getElementById(btn.dataset.section).style.display = "block";
        if(btn.dataset.section === "stock-section") fetchStock(); // refresh stock on stock tab
    });
});
sections.forEach(s => s.style.display = "none");
$("#dashboard-section").style.display = "block";

// ======================================================
// Logout
// ======================================================
$("#logout-btn")?.addEventListener("click", () => {
    // window.location.href="/";
});

// ======================================================
// Year Switcher
// ======================================================
const yearContents = $$(".year-content");
yearContents.forEach(y => y.style.display = "none");
$("#year1").style.display = "block";

$$(".year-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        yearContents.forEach(y => y.style.display = "none");
        $("#" + btn.dataset.year).style.display = "block";
    });
});

// ======================================================
// Overlays
// ======================================================
const overlayForm = $("#overlay-form");
const addEntryBtn = $("#add-entry-btn");
const maleBtn = $("#male-btn");
const femaleBtn = $("#female-btn");
const maleForm = $("#male-form");
const femaleForm = $("#female-form");
const addStockBtn = $("#add-stock-btn");
const addStockForm = $("#add-stock-form");

addEntryBtn.addEventListener("click", () => overlayForm.classList.remove("hidden"));
maleBtn.addEventListener("click", () => {
    overlayForm.classList.add("hidden");
    maleForm.classList.remove("hidden");
});
femaleBtn.addEventListener("click", () => {
    overlayForm.classList.add("hidden");
    femaleForm.classList.remove("hidden");
});
addStockBtn.addEventListener("click", () => addStockForm.classList.remove("hidden"));

document.querySelectorAll(".close-btn").forEach(btn => btn.addEventListener("click", e => {
    let el = e.target;
    while (el && !el.classList.contains("overlay")) el = el.parentElement;
    if (el) el.classList.add("hidden");
}));

// ======================================================
// Dashboard Tables
// ======================================================
const dashboardDateEl = $("#dashboard-date");
const prevBtn = $("#prev-day-btn");
const nextBtn = $("#next-day-btn");
const boysTableBody = $("#dashboard-table-boys tbody");
const girlsTableBody = $("#dashboard-table-girls tbody");
const waitingBoysTableBody = $("#waiting-list-table-boys tbody");
const waitingGirlsTableBody = $("#waiting-list-table-girls tbody");
let currentDate = new Date();

function formatDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderTablesForDate(dateStr) {
    dashboardDateEl.textContent = dateStr;
    boysTableBody.innerHTML = "";
    girlsTableBody.innerHTML = "";
    waitingBoysTableBody.innerHTML = "";
    waitingGirlsTableBody.innerHTML = "";
}

// ======================================================
// Weekly Summary
// ======================================================
function setWeeklySummaryDates() {
    const summaryWeeklyDateEl = $("#summary-weekly-date");
    const today = new Date();
    const day = today.getDay();
    const monday = new Date(today);
    const friday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7));
    friday.setDate(monday.getDate() + 4);
    const opt = { month: 'short', day: 'numeric' };
    summaryWeeklyDateEl.textContent =
        `${monday.toLocaleDateString('en-US', opt)} - ${friday.toLocaleDateString('en-US', opt)}, ${today.getFullYear()}`;
}

// ======================================================
// Fetch Database Entries
// ======================================================
async function fetchDatabaseEntries() {
    try {
        const res = await fetch("/api/entries/unclaimed");
        if (!res.ok) throw new Error("Failed to fetch database entries");
        const data = await res.json();

        for (let year = 1; year <= 5; year++) {
            const yearEl = document.getElementById(`year${year}`);
            if (!yearEl) continue;
            const unclaimedTableBody = yearEl.querySelector(".unclaimed-table tbody");
            const claimedTableBody = yearEl.querySelector(".claimed-table tbody");
            if (unclaimedTableBody) unclaimedTableBody.innerHTML = "";
            if (claimedTableBody) claimedTableBody.innerHTML = "";
            const yearEntries = data.entries.filter(e => Number(e.year) === year);

            yearEntries.forEach(entry => {
                const row = document.createElement("tr");
                const sizes = entry.gender.toLowerCase() === "male"
                    ? `<td>${entry.polo_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td>`
                    : `<td>${entry.blouse_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.skirt_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td>`;
                if (entry.claimed > 0) {
                    row.innerHTML = `<td>${entry.student_id}</td><td>${entry.student_name}</td><td>${entry.gender}</td>${sizes}`;
                    claimedTableBody.appendChild(row);
                } else {
                    row.innerHTML = `<td>${entry.student_id}</td><td>${entry.student_name}</td><td>${entry.gender}</td>${sizes}<td><button class="claim-btn" data-id="${entry.id}">Claim</button></td>`;
                    unclaimedTableBody.appendChild(row);
                    row.querySelector(".claim-btn").addEventListener("click", async () => {
                        try {
                            const res = await fetch(`/api/entry/claim/${entry.id}`, { method: "POST" });
                            const result = await res.json();
                            if (result.success) {
                                await fetchDashboardEntries();
                                await fetchDatabaseEntries();
                            } else alert(result.error || "Failed to claim entry");
                        } catch (err) {
                            console.error(err); alert("Server error");
                        }
                    });
                }
            });
        }
    } catch (err) { console.error(err); }
}

// ======================================================
// Fetch Dashboard Entries
// ======================================================
async function fetchDashboardEntries() {
    try {
        const res = await fetch(`/dashboard/admin?date=${formatDate(currentDate)}`);
        if (!res.ok) throw new Error("Failed to fetch entries");
        const data = await res.json();

        renderTablesForDate(formatDate(currentDate)); // clears dashboards but NOT stock

        const createRow = (entry, parent) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${entry.student_id}</td>
                <td>${entry.year}</td>
                <td>${entry.student_name}</td>
                ${entry.gender.toLowerCase() === "male"
                    ? `<td>${entry.polo_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td>`
                    : `<td>${entry.blouse_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.skirt_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td>`}
                <td><button class="claim-btn" data-id="${entry.id}">Claim</button></td>`;
            parent.appendChild(row);
            row.querySelector(".claim-btn").addEventListener("click", async () => {
                try {
                    const res = await fetch(`/api/entry/claim/${entry.id}`, { method: "POST" });
                    const result = await res.json();
                    if (result.success) {
                        await fetchDashboardEntries();
                        await fetchDatabaseEntries();
                    } else alert(result.error || "Failed to claim entry");
                } catch (err) { console.error(err); alert("Server error"); }
            });
        };

        data.entries.forEach(entry => {
            if (entry.waiting_list) {
                const rowHTML = entry.gender.toLowerCase() === "male"
                    ? `<tr><td>${entry.student_id}</td><td>${entry.year}</td><td>${entry.student_name}</td><td>${entry.polo_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td></tr>`
                    : `<tr><td>${entry.student_id}</td><td>${entry.year}</td><td>${entry.student_name}</td><td>${entry.blouse_size || ""}</td><td>${entry.slacks_size || ""}</td><td>${entry.skirt_size || ""}</td><td>${entry.shirt_size || ""}</td><td>${entry.jp_size || ""}</td></tr>`;
                if (entry.gender.toLowerCase() === "male") waitingBoysTableBody.insertAdjacentHTML("beforeend", rowHTML);
                else waitingGirlsTableBody.insertAdjacentHTML("beforeend", rowHTML);
            } else {
                if (entry.gender.toLowerCase() === "male") createRow(entry, boysTableBody);
                else createRow(entry, girlsTableBody);
            }
        });

        await fetchDatabaseEntries();
        await fetchStock(); // update stock last
    } catch (err) { console.error(err); }
}

// ======================================================
// Stock
// ======================================================
async function fetchStock() {
    try {
        const res = await fetch("/api/stock");
        if (!res.ok) throw new Error("Failed to fetch stock");
        const data = await res.json();

        const tdMap = {
            "boys-polo": "stock-polo-",
            "boys-slacks": "stock-slacks-",
            "girls-blouse": "stock-blouse-",
            "girls-slacks": "stock-slacks-",
            "girls-skirt": "stock-skirt-",
            "shirt": "stock-shirt-",
            "jp": "stock-jp-"
        };

        for (const [garment, sizes] of Object.entries(data)) {
            for (const [size, qty] of Object.entries(sizes)) {
                const tdId = tdMap[garment] + size;
                const td = document.getElementById(tdId);
                if (td) td.textContent = qty;
            }
        }
    } catch (err) { console.error(err); }
}

// ======================================================
// Date navigation
// ======================================================
prevBtn.addEventListener("click", () => {
    currentDate.setDate(currentDate.getDate() - 1);
    fetchDashboardEntries();
});
nextBtn.addEventListener("click", () => {
    currentDate.setDate(currentDate.getDate() + 1);
    fetchDashboardEntries();
});

// ======================================================
// Add student
// ======================================================
function addStudent(payload, formEl) {
    return fetch("/api/entry/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    }).then(res => res.json()).then(async data => {
        if (data.success) {
            formEl.querySelectorAll("input").forEach(i => i.value = "");
            formEl.classList.add("hidden");
            await fetchDashboardEntries();
            await fetchDatabaseEntries();
        } else alert(data.error || "Error adding entry");
    }).catch(err => { console.error(err); alert("Server error"); });
}

// ======================================================
// DOMContentLoaded
// ======================================================
document.addEventListener("DOMContentLoaded", async () => {
    await fetchDashboardEntries();
    await fetchDatabaseEntries();
    await fetchStock();

    document.getElementById("regular-submit-male").addEventListener("click", e => {
        e.preventDefault();
        const payload = {
            student_name: $("#male-name").value,
            student_id: $("#male-id").value,
            year: $("#male-year").value,
            gender: "male",
            polo_size: $("#male-polo-size").value,
            slacks_size: $("#male-slacks-size").value,
            shirt_size: $("#male-shirt-size").value,
            jp_size: $("#male-jp-size").value,
            scheduled_date: formatDate(currentDate)
        };
        addStudent(payload, $("#male-form"));
    });

    document.getElementById("regular-submit-female").addEventListener("click", e => {
        e.preventDefault();
        const payload = {
            student_name: $("#female-name").value,
            student_id: $("#female-id").value,
            year: $("#female-year").value,
            gender: "female",
            blouse_size: $("#female-blouse-size").value,
            slacks_size: $("#female-slacks-size").value,
            skirt_size: $("#female-skirt-size").value,
            shirt_size: $("#female-shirt-size").value,
            jp_size: $("#female-jp-size").value,
            scheduled_date: formatDate(currentDate)
        };
        addStudent(payload, $("#female-form"));
    });

    document.getElementById("submit-stock-btn").addEventListener("click", async () => {
        const garment = $("#stock-garment").value;
        const size = $("#stock-size").value.trim();
        const quantity = parseInt($("#stock-quantity").value);

        if (!size || isNaN(quantity) || quantity < 1) {
            alert("Please enter valid size and quantity");
            return;
        }

        const response = await fetch("/api/stock/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ garment, size, quantity })
        });

        if (!response.ok) {
            const err = await response.json();
            alert(err.message);
            return;
        }

        const data = await response.json();
        const tdMap = {
            "boys-polo": "stock-polo-",
            "boys-slacks": "stock-slacks-",
            "girls-blouse": "stock-blouse-",
            "girls-slacks": "stock-slacks-",
            "girls-skirt": "stock-skirt-",
            "shirt": "stock-shirt-",
            "jp": "stock-jp-"
        };

        const td = document.getElementById(tdMap[garment] + size);
        if (td) td.textContent = data.new_quantity;

        $("#stock-size").value = "";
        $("#stock-quantity").value = 1;
        $("#add-stock-form").classList.add("hidden");
    });
});
