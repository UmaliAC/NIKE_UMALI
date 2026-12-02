document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const toggleButtons = document.querySelectorAll(".toggle-password");

    // Toggle password visibility supporting any structure
    toggleButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = btn.getAttribute("data-target");
            const input = targetId
                ? document.getElementById(targetId)
                : btn.parentElement.querySelector("input");

            if (!input) return;

            const isPassword = input.type === "password";
            input.type = isPassword ? "text" : "password";

            const eyeOpen = btn.querySelector(".eye-open");
            const eyeClosed = btn.querySelector(".eye-closed");

            if (eyeOpen && eyeClosed) {
                eyeOpen.style.display = isPassword ? "none" : "block";
                eyeClosed.style.display = isPassword ? "block" : "none";
            }
        });
    });

    // Login form submission
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            // Supports both #loginEmail and #email IDs
            const emailInput = document.getElementById("loginEmail") || document.getElementById("email");
            // Supports both #loginPassword and #password IDs
            const passwordInput = document.getElementById("loginPassword") || document.getElementById("password");

            const email = emailInput?.value.trim().toLowerCase();
            const password = passwordInput?.value;

            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Logging in...";
            }

            try {
                const response = await fetch("http://localhost:3000/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();
                console.log("Login response:", data);

                if (response.ok && data.success) {
                    localStorage.setItem("nikeUser", JSON.stringify(data.user));
                    localStorage.setItem("nikeLoggedIn", "true");
                    
                    // Redirects straight to your welcome page (index.html)
                    window.location.href = "index.html";
                } else {
                    alert(data.message || data.error || "Invalid email or password.");
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = "Log In →";
                    }
                }
            } catch (err) {
                console.error("Error connecting to server:", err);
                alert("Unable to connect to the server. Make sure your backend is running.");
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Log In →";
                }
            }
        });
    }
});