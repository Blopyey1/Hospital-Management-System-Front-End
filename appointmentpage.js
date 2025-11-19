document.addEventListener("DOMContentLoaded", () => {

    setTimeout(() => document.body.classList.add("fade-in"), 10);

    if (!localStorage.getItem("loggedInUser")) {
        window.location.href = "loginpage.html";
        return;
    }

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("overlay");
    const menuIcon = document.querySelector(".menu-icon");
    const tableBody = document.querySelector("table tbody");

    const appointmentModal = document.getElementById("appointmentModal");
    const openModalBtn = document.getElementById("openModal");
    const closeModalBtn = document.getElementById("closeModal");
    const saveAppointmentBtn = document.getElementById("saveAppointment");

    const manageModal = document.getElementById("manageAppointmentModal");
    const closeManageModalBtn = document.getElementById("closeManageModal");
    const manageSubmitBtn = document.getElementById("manageSubmit");
    const manageBackBtn = document.getElementById("manageBack");

    const selectDoctor = document.getElementById("selectDoctor");
    const appointmentType = document.getElementById("appointmentType");

    const nameField = document.getElementById("appointmentName");
    const mobileField = document.getElementById("appointmentMobile");
    const issueField = document.getElementById("appointmentIssue");
    const dateField = document.getElementById("appointmentDate");
    const timeField = document.getElementById("appointmentTime");
    const statusField = document.getElementById("appointmentStatus");
    const amountField = document.getElementById("appointmentAmount");

    const patientStatusFilter = document.getElementById("categoryFilter");
    const logoutBtn = document.getElementById("logoutBtn");
    const backModalBtn = document.getElementById("backModal");
    const selectedPatientIndex = localStorage.getItem("selectedPatientIndex");

    const managePatientName = document.getElementById("managePatientName");
    const managePatientNumber = document.getElementById("managePatientNumber");
    const manageType = document.getElementById("manageType");
    const manageDoctor = document.getElementById("manageDoctor");
    const manageDate = document.getElementById("manageDate");
    const manageTime = document.getElementById("manageTime");
    const manageRemark = document.getElementById("manageRemark");
    const manageAmount = document.getElementById("manageAmount");
    const manageStatus = document.getElementById("manageStatus");

    let currentAppointmentIndex = null;
    let appointmentCondition = "";

    const getPatients = () => JSON.parse(localStorage.getItem("patients") || "[]");
    const getAppointments = () => JSON.parse(localStorage.getItem("appointments") || "[]");
    const saveAppointments = list => localStorage.setItem("appointments", JSON.stringify(list));
    const savePatients = list => localStorage.setItem("patients", JSON.stringify(list));

    menuIcon.addEventListener("click", () => {
        sidebar.classList.toggle("active");
        overlay.classList.add("active");
    });
        overlay.addEventListener("click", e => {
            if (e.target === overlay) { // only if the overlay itself is clicked
                sidebar.classList.remove("active");
                closeModal();
                closeManageModal();
                overlay.classList.remove("active");
            }
        });

    const doctorsList = [
        "Dr. Santos – Cardiology",
        "Dr. Reyes – Pediatrics",
        "Dr. Cruz – Neurology",
        "Dr. Garcia – General Medicine",
        "Dr. Lopez – Surgery",
        "Dr. Fernandez – Obstetrics & Gynecology"
    ];

        const appointmentTypes = {
            "Dr. Santos – Cardiology": ["Check-up", "Cardiology Consultation", "ECG Test", "Stress Test", "Heart Check-up", "Follow-up", ],
            "Dr. Reyes – Pediatrics": ["Check-up", "Child Consultation", "Immunization", "Growth Check-up", "Follow-up", ],
            "Dr. Cruz – Neurology": ["Check-up", "Neurological Evaluation", "EEG", "MRI/CT Review", "Follow-up", ],
            "Dr. Garcia – General Medicine": ["Check-up", "General Consultation", "Routine Check-up", "Health Assessment", "Follow-up", ],
            "Dr. Lopez – Surgery": ["Surgery Scheduling", "Pre-Surgery Assessment", "Pre-Operative Evaluation", "Post-Surgery Follow-up", "Wound Check", "Suture Removal", ],
            "Dr. Fernandez – Obstetrics & Gynecology": ["Prenatal Check-up", "Pelvic Examination", "Ultrasound Review", "Postpartum Check-up", "Follow-up",]
        };


    const loadDoctors = select => {
        select.innerHTML = '<option value="">-- Choose Doctor / Department --</option>';
        doctorsList.forEach(d => select.appendChild(new Option(d, d)));
    };

    const loadAppointmentTypes = (doctor, select) => {
        select.innerHTML = '<option value="">-- Choose Appointment Type --</option>';
        if (appointmentTypes[doctor]) {
            appointmentTypes[doctor].forEach(t => select.appendChild(new Option(t, t)));
        }
    };

    selectDoctor.addEventListener("change", () => loadAppointmentTypes(selectDoctor.value, appointmentType));

    const openModal = (prefillPatient = null) => {
        appointmentModal.classList.add("active");
        overlay.classList.add("active");

        loadDoctors(selectDoctor);
        appointmentType.innerHTML = '<option value="">-- Choose Appointment Type --</option>';
        dateField.value = timeField.value = amountField.value = "";
        statusField.value = "Pending";

        if (prefillPatient !== null) {
            const patients = getPatients();
            const p = patients[prefillPatient];
            if (p) {
                nameField.value = p.name;
                mobileField.value = p.mobile;
                issueField.value = p.remark || "";
                appointmentCondition = p.status || "Regular";
            }
        } else {
            nameField.value = mobileField.value = issueField.value = "";
            appointmentCondition = "";
        }
    };

    const closeModal = () => {
        appointmentModal.classList.remove("active");
        overlay.classList.remove("active");
    };
    closeModalBtn.addEventListener("click", closeModal);
    backModalBtn.addEventListener("click", closeModal);

    saveAppointmentBtn.addEventListener("click", () => {
        const name = nameField.value.trim();
        const mobile = mobileField.value.trim();
        const issue = issueField.value.trim();
        const date = dateField.value;
        const time = timeField.value;
        const status = statusField.value;
        const amount = amountField.value.trim();
        const doctor = selectDoctor.value;
        const type = appointmentType.value;

        if (!name || !mobile || !issue || !date || !time || !amount || !doctor || !type) {
            return alert("All fields are required!");
        }

        let patients = getPatients();
        if (!patients.some(p => p.name === name && p.mobile === mobile)) {
            patients.push({ name, mobile, remark: issue, status: appointmentCondition || "Regular" });
            savePatients(patients);
        }

        const appointments = getAppointments();
        appointments.push({ name, mobile, issue, date, time, status, amount, doctor, appointmentType: type, condition: appointmentCondition || "Regular" });
        saveAppointments(appointments);

        loadAppointments();
        closeModal();
        alert("Appointment saved successfully!");
    });

    const formatTimeAMPM = timeStr => {
        if (!timeStr) return "";
        const [hour, minute] = timeStr.split(":").map(Number);
        const ampm = hour >= 12 ? "PM" : "AM";
        const hour12 = hour % 12 === 0 ? 12 : hour % 12;
        return `${hour12}:${minute.toString().padStart(2, "0")} ${ampm}`;
    };

    const getStatusClass = status => ({ processing: "status-processing", completed: "status-completed" }[status?.toLowerCase()] || "status-pending");

    const addRowToTable = (a, i) => {
        const row = tableBody.insertRow();
        row.insertCell(0).textContent = i + 1;
        row.insertCell(1).textContent = a.name;
        row.insertCell(2).textContent = a.mobile;
        row.insertCell(3).textContent = a.issue || "";
        row.insertCell(4).textContent = a.condition || "";
        row.insertCell(5).textContent = a.doctor || "";
        row.insertCell(6).textContent = a.appointmentType || "";
        row.insertCell(7).textContent = formatTimeAMPM(a.time);
        row.insertCell(8).textContent = a.status || "Pending";
        row.cells[8].className = getStatusClass(a.status);
        row.insertCell(9).textContent = a.amount || "";

        const actionCell = row.insertCell(10);
        const container = document.createElement("div");
        container.className = "action-container";
        container.innerHTML = `
            <button class="action-btn"><i class="fa-solid fa-ellipsis-vertical"></i></button>
            <div class="action-menu">
                <button class="manage">Manage</button>
                <button class="delete">Delete</button>
                <button class="done">Done</button>
            </div>
        `;
        actionCell.appendChild(container);

        const actionBtn = container.querySelector(".action-btn");
        const menu = container.querySelector(".action-menu");
        actionBtn.addEventListener("click", e => { e.stopPropagation(); menu.classList.toggle("show"); });
        document.addEventListener("click", e => { if (!container.contains(e.target)) menu.classList.remove("show"); });

        container.querySelector(".delete").addEventListener("click", () => {
            if (confirm("Delete this appointment?")) {
                const list = getAppointments();
                list.splice(i, 1);
                saveAppointments(list);
                loadAppointments();
            }
        });

        container.querySelector(".done").addEventListener("click", () => {
            const list = getAppointments();
            list[i].status = "Completed";
            saveAppointments(list);
            loadAppointments();
        });

        container.querySelector(".manage").addEventListener("click", () => {
            openManageModal(i);
        });
    };

    const loadAppointments = () => {
        const filter = patientStatusFilter.value;
        tableBody.innerHTML = "";
        getAppointments()
            .filter(a => filter === "All" || a.status === filter)
            .forEach(addRowToTable);
    };

    patientStatusFilter.addEventListener("change", loadAppointments);

    const openManageModal = index => {
        const a = getAppointments()[index];
        if (!a) return;
        currentAppointmentIndex = index;

        managePatientName.textContent = a.name;
        managePatientNumber.textContent = a.mobile;

        loadDoctors(manageDoctor);
        manageDoctor.value = a.doctor || "";

        // Load appointment types first
        loadAppointmentTypes(manageDoctor.value, manageType);
        manageType.value = a.appointmentType || "";

        manageDoctor.onchange = () => {
            loadAppointmentTypes(manageDoctor.value, manageType);
        };

        manageDate.value = a.date;
        manageTime.value = a.time;
        manageRemark.value = a.issue || "";
        manageAmount.value = a.amount || "";
        manageStatus.value = a.status || "Pending";

        manageModal.classList.add("active");
        overlay.classList.add("active");
    };

    const closeManageModal = () => {
        manageModal.classList.remove("active");
        overlay.classList.remove("active");
        currentAppointmentIndex = null;
    };
    closeManageModalBtn.addEventListener("click", closeManageModal);
    manageBackBtn.addEventListener("click", closeManageModal);

    manageSubmitBtn.addEventListener("click", () => {
        if (currentAppointmentIndex === null) return;
        const list = getAppointments();
        list[currentAppointmentIndex] = {
            ...list[currentAppointmentIndex],
            doctor: manageDoctor.value,
            appointmentType: manageType.value,
            date: manageDate.value,
            time: manageTime.value,
            issue: manageRemark.value,
            amount: manageAmount.value,
            status: manageStatus.value
        };
        saveAppointments(list);
        loadAppointments();
        closeManageModal();
        alert("Appointment updated successfully!");
    });

    openModalBtn.addEventListener("click", () => window.location.href = "patientpage.html?fromAppointment=1");

    if (selectedPatientIndex !== null) {
        openModal(parseInt(selectedPatientIndex));
        localStorage.removeItem("selectedPatientIndex");
    }

    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("loggedInUser");
        window.location.href = "loginpage.html";
    });

    loadAppointments();
});
