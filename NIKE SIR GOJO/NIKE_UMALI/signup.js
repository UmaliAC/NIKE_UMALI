document.addEventListener("DOMContentLoaded", () => {
    // 1. Password Visibility Toggle
    const toggleButtons = document.querySelectorAll(".toggle-password");
    toggleButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = btn.getAttribute("data-target");
            const input = targetId ? document.getElementById(targetId) : btn.parentElement.querySelector("input");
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

    // 2. Sign Up Form Submission
    const signupForm = document.getElementById("signupForm");
    const signupView = document.getElementById("signupView");
    const verificationView = document.getElementById("verificationView");
    const displayEmail = document.getElementById("displayEmail");

    let registeredEmail = "";

    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("fullName").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;
            const termsChecked = document.getElementById("terms").checked;

            if (!termsChecked) {
                alert("Please agree to the Terms of Service and Privacy Policy.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match!");
                return;
            }

            const submitBtn = signupForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Creating Account...";
            }

            try {
                const response = await fetch("http://localhost:3000/api/auth/signup", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();
                console.log("Signup response:", data);

                if (response.ok && data.success) {
                    registeredEmail = email;
                    if (displayEmail) displayEmail.textContent = email;
                    
                    // Switch view to OTP Verification screen
                    if (signupView) signupView.style.display = "none";
                    if (verificationView) verificationView.style.display = "block";
                } else {
                    alert(data.message || "Sign up failed. Please try again.");
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = "Create Account →";
                    }
                }
            } catch (error) {
                console.error("Signup error:", error);
                alert("Unable to connect to the server. Make sure node backend/server.js is running.");
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Create Account →";
                }
            }
        });
    }

    // 3. OTP Input Auto-focus Navigation
    const otpInputs = document.querySelectorAll(".otp-input");
    otpInputs.forEach((input, index) => {
        input.addEventListener("input", (e) => {
            const val = e.target.value;
            if (val && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });

        input.addEventListener("keydown", (e) => {
            if (e.key === "Backspace" && !input.value && index > 0) {
                otpInputs[index - 1].focus();
            }
        });
    });

    // 4. Verify Form Submission
    const verifyForm = document.getElementById("verifyForm");
    if (verifyForm) {
        verifyForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const code = Array.from(otpInputs).map(input => input.value).join("");

            if (code.length < 6) {
                alert("Please enter the complete 6-digit verification code.");
                return;
            }

            try {
                const response = await fetch("http://localhost:3000/api/auth/verify-email", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: registeredEmail, code })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    alert("Account verified successfully! You can now log in.");
                    window.location.href = "login.html";
                } else {
                    alert(data.message || "Invalid verification code.");
                }
            } catch (error) {
                console.error("Verification error:", error);
                alert("Server error during verification.");
            }
        });
    }

    // 5. Resend Code Handler
    const resendBtn = document.getElementById("resendCodeBtn");
    if (resendBtn) {
        resendBtn.addEventListener("click", async (e) => {
            e.preventDefault();
            try {
                const response = await fetch("http://localhost:3000/api/auth/resend-verification", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: registeredEmail })
                });

                const data = await response.json();
                if (response.ok && data.success) {
                    alert("A new verification code has been printed to your VS Code terminal!");
                } else {
                    alert(data.message || "Failed to resend code.");
                }
            } catch (error) {
                console.error("Resend error:", error);
                alert("Unable to connect to server.");
            }
        });
    }
});