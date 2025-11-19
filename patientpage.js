document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => document.body.classList.add("fade-in"), 10);

    if (!localStorage.getItem("loggedInUser")) window.location.href = "loginpage.html";

    // ===== DOM Elements =====
    const menuIcon = document.querySelector(".menu-icon");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");
    const patientModal = document.getElementById("patientModal");
    const openModalBtn = document.getElementById("openModal");
    const closeModalBtn = document.getElementById("closeModal");
    const savePatientBtn = document.getElementById("savePatient");
    const tableBody = document.querySelector("table tbody");
    const searchInput = document.getElementById("search-input");
    const typeFilter = document.getElementById("typeFilter");
    const patientCount = document.getElementById("patientCount");
    const logoutBtn = document.getElementById("logoutBtn");

        
    let editRow = null;

    // ===== Sidebar toggle =====
    menuIcon.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        overlay.classList.toggle("active");
    });
    overlay.addEventListener("click", () => {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");
        closeModal();
    });

    // ===== Modal =====
    const openModal = (row = null) => {
        patientModal.classList.add("active");
        if (row) {
            editRow = row;
            document.getElementById("modalTitle").textContent = "Edit Patient";
            document.getElementById("patientName").value = row.cells[1].textContent;
            document.getElementById("patientMobile").value = row.dataset.mobile;
            document.getElementById("patientRemark").value = row.cells[2].textContent;
            document.getElementById("patientStatus").value = row.cells[3].textContent;
        } else {
            editRow = null;
            document.getElementById("modalTitle").textContent = "Add Patient";
            document.getElementById("patientName").value = "";
            document.getElementById("patientMobile").value = "";
            document.getElementById("patientRemark").value = "";
            document.getElementById("patientStatus").value = "N/A";
        }
    };
    const closeModal = () => patientModal.classList.remove("active");

    openModalBtn.addEventListener("click", () => openModal());
    closeModalBtn.addEventListener("click", closeModal);
    patientModal.addEventListener("click", e => { if (e.target === patientModal) closeModal(); });

    // ===== LocalStorage =====
    const getPatients = () => JSON.parse(localStorage.getItem("patients") || "[]");
    const savePatients = list => localStorage.setItem("patients", JSON.stringify(list));

    const savePatientsFromTable = () => {
        const patients = Array.from(tableBody.rows).map(row => ({
            name: row.cells[1].textContent,
            mobile: row.dataset.mobile,
            remark: row.cells[2].textContent,
            status: row.cells[3].textContent
        }));
        savePatients(patients);
    };

    // ===== Add/Edit Patient =====
    savePatientBtn.addEventListener("click", () => {
        const name = document.getElementById("patientName").value.trim();
        const mobile = document.getElementById("patientMobile").value.trim();
        const remark = document.getElementById("patientRemark").value.trim();
        const status = document.getElementById("patientStatus").value;

        if (!name) return alert("Name is required");
        if (!mobile || !/^\d+$/.test(mobile)) return alert("Mobile must be numeric");

        if (editRow) {
            editRow.cells[1].textContent = name;
            editRow.dataset.mobile = mobile;
            editRow.cells[2].textContent = remark;
            editRow.cells[3].textContent = status;
        } else {
            addRowToTable(name, mobile, remark, status);
        }

        savePatientsFromTable();
        updatePatientCount();
        closeModal();
        applyFilters();
    });

    // ===== Table Row =====
    const addRowToTable = (name, mobile, remark, status) => {
        const row = tableBody.insertRow();
        row.dataset.mobile = mobile;
        row.insertCell(0).textContent = tableBody.rows.length;
        row.insertCell(1).textContent = name;
        row.insertCell(2).textContent = remark;
        row.insertCell(3).textContent = status;

        const actionCell = row.insertCell(4);
        actionCell.style.textAlign = "center";

        const dropdown = document.createElement("div");
        dropdown.classList.add("dropdown");

        const dropBtn = document.createElement("button");
        dropBtn.classList.add("dropbtn");
        dropBtn.innerHTML = "<i class='fa-solid fa-ellipsis-vertical'></i>";

        const dropContent = document.createElement("div");
        dropContent.classList.add("dropdown-content");

        // ===== Select Patient =====
        const selectLink = document.createElement("a");
        selectLink.href = "#";
        selectLink.textContent = "Select Patient";
        selectLink.addEventListener("click", e => {
            e.preventDefault();
            localStorage.setItem("selectedPatientIndex", Array.from(tableBody.rows).indexOf(row));
            window.location.href = "appointmentpage.html";
        });
        dropContent.appendChild(selectLink);

        // Edit
        const editLink = document.createElement("a");
        editLink.href = "#";
        editLink.textContent = "Edit";
        editLink.addEventListener("click", e => {
            e.preventDefault();
            openModal(row);
            dropdown.classList.remove("active");
        });
        dropContent.appendChild(editLink);

        // Delete
        const deleteLink = document.createElement("a");
        deleteLink.href = "#";
        deleteLink.textContent = "Delete";
        deleteLink.addEventListener("click", e => {
            e.preventDefault();
            row.remove();
            updateIDs();
            savePatientsFromTable();
            updatePatientCount();
        });
        dropContent.appendChild(deleteLink);

        dropdown.appendChild(dropBtn);
        dropdown.appendChild(dropContent);
        actionCell.appendChild(dropdown);

        dropBtn.addEventListener("click", e => {
            e.stopPropagation();
            document.querySelectorAll(".dropdown").forEach(d => { if (d !== dropdown) d.classList.remove("active"); });
            dropdown.classList.toggle("active");
        });
    };

    const updateIDs = () => Array.from(tableBody.rows).forEach((row, i) => row.cells[0].textContent = i + 1);
    const updatePatientCount = () => patientCount.textContent = `Total Patients: ${tableBody.rows.length}`;

    // ===== Filters =====
    const applyFilters = () => {
        const searchQuery = searchInput.value.toLowerCase();
        const type = typeFilter.value;

        Array.from(tableBody.rows).forEach(row => {
            const text = (row.cells[1].textContent + " " + row.cells[2].textContent).toLowerCase();
            const status = row.cells[3].textContent;
            let show = text.includes(searchQuery);

            if (type === "priority") show = show && ["PWD","Pregnant",,"Emergency","Critical", "Inpatient"].includes(status);
            else if (type === "regular") show = show && ["N/A","Outpatient","Referral"].includes(status);

            row.style.display = show ? "" : "none";
        });

        updatePatientCount();
    };
    searchInput.addEventListener("input", applyFilters);
    typeFilter.addEventListener("change", applyFilters);

    // ===== Logout =====
    logoutBtn.addEventListener("click", e => {
        e.preventDefault();
        document.body.classList.remove("fade-in");
        document.body.classList.add("fade-out");
        setTimeout(() => {
            localStorage.removeItem("loggedInUser");
            window.location.href = "loginpage.html";
        }, 500);
    });

    // ===== Load patients =====
    const loadPatients = () => {
        const patients = getPatients();
        tableBody.innerHTML = "";
        patients.forEach(p => addRowToTable(p.name, p.mobile, p.remark, p.status));
        updateIDs();
        updatePatientCount();
    };

    loadPatients();
});
