document.addEventListener("DOMContentLoaded", () => {
    const menuIcon = document.querySelector(".menu-icon");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");
    const logoutBtn = document.getElementById("logoutBtn");

    const modal = document.getElementById("issueModal");
    const openModalBtn = document.getElementById("openModal");
    const closeModalBtn = document.getElementById("closeModal");
    const saveBtn = document.getElementById("saveIssue");
    const tableBody = document.getElementById("issueTableBody");
    const searchInput = document.getElementById("searchInput");
    const issueNameInput = document.getElementById("issueName");
    const modalTitle = document.getElementById("modalTitle");

    let issues = JSON.parse(localStorage.getItem("issues") || "[]");
    let patients = JSON.parse(localStorage.getItem("patients") || "[]");
    let editId = null;

    // ===== Fade-in page =====
    setTimeout(() => {
        document.body.classList.add("fade-in");
    }, 10);

    // ===== Sidebar toggle =====
    menuIcon.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        overlay.classList.toggle("active");
    });

    overlay.addEventListener("click", () => {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");
        modal.classList.remove("active");
    });

    // ===== Logout =====
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        document.body.classList.remove("fade-in");
        document.body.classList.add("fade-out");
        setTimeout(() => {
            localStorage.removeItem("loggedInUser");
            window.location.href = "loginpage.html";
        }, 500);
    });

    // ===== Redirect if not logged in =====
    if (!localStorage.getItem("loggedInUser")) {
        window.location.href = "loginpage.html";
    }

    // ===== Update Table =====
    function updateTable() {
        tableBody.innerHTML = "";
        issues.forEach(issue => {
            const totalPatients = patients.filter(p => p.remark?.toLowerCase() === issue.name.toLowerCase()).length;
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${issue.id}</td>
                <td>${issue.name}</td>
                <td>${totalPatients}</td>
                <td>
                    <div class="dropdown">
                        <button class="dropbtn"><i class="fa-solid fa-ellipsis-vertical"></i></button>
                        <div class="dropdown-content">
                            <a href="#" class="edit">Edit</a>
                            <a href="#" class="delete">Delete</a>
                        </div>
                    </div>
                </td>
            `;
            row.querySelector(".edit").addEventListener("click", e => {
                e.preventDefault();
                editId = issue.id;
                issueNameInput.value = issue.name;
                modalTitle.textContent = "Edit Issue";
                modal.classList.add("active");
            });
            row.querySelector(".delete").addEventListener("click", e => {
                e.preventDefault();
                if (confirm("Are you sure you want to delete this issue?")) {
                    issues = issues.filter(i => i.id !== issue.id);
                    saveToLocal();
                }
            });
            tableBody.appendChild(row);
        });

        // Dropdown toggle
        document.querySelectorAll(".dropbtn").forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                document.querySelectorAll(".dropdown").forEach(d => { if(d !== btn.parentElement) d.classList.remove("active"); });
                btn.parentElement.classList.toggle("active");
            });
        });
    }

    function saveToLocal() {
        localStorage.setItem("issues", JSON.stringify(issues));
        updateTable();
    }

    // ===== Modal =====
    openModalBtn.addEventListener("click", () => {
        modal.classList.add("active");
        issueNameInput.value = "";
        modalTitle.textContent = "Add Issue";
        editId = null;
    });
    closeModalBtn.addEventListener("click", () => modal.classList.remove("active"));
    modal.addEventListener("click", e => { if(e.target === modal) modal.classList.remove("active"); });

    saveBtn.addEventListener("click", () => {
        const name = issueNameInput.value.trim();
        if(!name) return alert("Please enter issue name.");

        if(editId) {
            const issue = issues.find(i => i.id === editId);
            issue.name = name;
            editId = null;
        } else {
            issues.push({ id: issues.length ? Math.max(...issues.map(i => i.id)) + 1 : 1, name });
        }

        saveToLocal();
        modal.classList.remove("active");
        issueNameInput.value = "";
    });

    // ===== Search =====
    searchInput.addEventListener("input", () => {
        const query = searchInput.value.toLowerCase();
        document.querySelectorAll("#issueTableBody tr").forEach(row => {
            const text = row.cells[1].textContent.toLowerCase();
            row.style.display = text.includes(query) ? "" : "none";
        });
    });

    // ===== Close Dropdown on click outside =====
    document.addEventListener("click", () => {
        document.querySelectorAll(".dropdown").forEach(d => d.classList.remove("active"));
    });

    // ===== Initialize =====
    updateTable();
});
