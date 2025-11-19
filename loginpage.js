document.addEventListener("DOMContentLoaded", () => {
    const loginTab = document.getElementById("loginTab");
    const signupTab = document.getElementById("signupTab");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    const toggleLoginPassword = document.getElementById("toggleLoginPassword");
    const loginPassword = document.getElementById("loginPassword");
    const toggleSignupPassword = document.getElementById("toggleSignupPassword");
    const signupPassword = document.getElementById("signupPassword");

    // ===== Show/hide password =====
    function togglePassword(input, icon) {
        input.type = input.type === "password" ? "text" : "password";
        icon.classList.toggle("fa-eye-slash");
    }

    toggleLoginPassword.addEventListener("click", () =>
        togglePassword(loginPassword, toggleLoginPassword)
    );

    toggleSignupPassword.addEventListener("click", () =>
        togglePassword(signupPassword, toggleSignupPassword)
    );

    // ===== Switch tabs =====
    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        signupTab.classList.remove("active");
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");
    });

    signupTab.addEventListener("click", () => {
        signupTab.classList.add("active");
        loginTab.classList.remove("active");
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
    });

    // ===== Signup (USERNAME instead of email) =====
    signupForm.addEventListener("submit", e => {
        e.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const username = document.getElementById("signupUser").value.trim();
        const password = signupPassword.value.trim();

        if (!name || !username || !password)
            return alert("Please fill all fields.");

        if (password.length < 6)
            return alert("Password must be at least 6 characters.");

        // Load users
        let users = JSON.parse(localStorage.getItem("users") || "[]");

        // Check if username already exists
        if (users.some(u => u.username === username))
            return alert("Username already exists.");

        // Save new user
        users.push({ name, username, password });
        localStorage.setItem("users", JSON.stringify(users));

        alert("Account created! Please login.");

        signupForm.reset();
        loginTab.click();
    });

    // ===== Login (USERNAME instead of email) =====
    loginForm.addEventListener("submit", e => {
        e.preventDefault();

        const username = document.getElementById("loginUser").value.trim();
        const passwordValue = loginPassword.value.trim();

        let users = JSON.parse(localStorage.getItem("users") || "[]");

        const user = users.find(
            u => u.username === username && u.password === passwordValue
        );

        if (!user) return alert("Invalid username or password.");

        // Save logged user
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        // Redirect
        window.location.href = "homepage.html";
    });

    // ===== Auto redirect if already logged in =====
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
    if (loggedInUser) {
        window.location.href = "homepage.html";
    }
});
