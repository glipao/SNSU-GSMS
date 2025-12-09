document.addEventListener("DOMContentLoaded", () => {
    // Display current date below header
    const dateElement = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    dateElement.textContent = today.toLocaleDateString('en-US', options);

    // Logout button
    const logoutBtn = document.getElementById("logout-btn");
    logoutBtn.addEventListener("click", async () => {
        await fetch("/logout");
        window.location.href = "/"; // redirect to login page
    });

    // Load dashboard entries from backend
    const tableBody = document.querySelector("#dashboard-table tbody");
    fetch("/dashboard/admin")
        .then(res => res.json())
        .then(data => {
            if (data.entries) {
                data.entries.forEach(entry => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${entry.db_id}</td>
                        <td>${entry.student_id}</td>
                        <td>${entry.student_name}</td>
                        <td>${entry.gender}</td>
                        <td>${entry.year}</td>
                        <td>${entry.claimed ? "Yes" : "No"}</td>
                        <td>${entry.polo_size || "-"}</td>
                        <td>${entry.slacks_size || "-"}</td>
                        <td>${entry.shirt_size || "-"}</td>
                        <td>${entry.jp_size || "-"}</td>
                        <td>${entry.blouse_size || "-"}</td>
                        <td>${entry.skirt_size || "-"}</td>
                    `;
                    tableBody.appendChild(tr);
                });
            } else if (data.error) {
                tableBody.innerHTML = `<tr><td colspan="12">${data.error}</td></tr>`;
            }
        })
        .catch(err => {
            console.error(err);
            tableBody.innerHTML = `<tr><td colspan="12">Failed to load data</td></tr>`;
        });
});
