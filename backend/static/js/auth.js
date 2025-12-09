const showSignupBtn = document.getElementById("show-signup");
const showLoginBtn = document.getElementById("show-login");

const loginContainer = document.getElementById("login-container");
const signupContainer = document.getElementById("signup-container");

// Hide signup by default
signupContainer.style.display = "none";

// Switch to signup
showSignupBtn.addEventListener("click", () => {
    loginContainer.style.display = "none";
    signupContainer.style.display = "block";
});

// Switch to login
showLoginBtn.addEventListener("click", () => {
    signupContainer.style.display = "none";
    loginContainer.style.display = "block";
});

//--------------------------------------------//
//------------------BACKEND-------------------//
//--------------------------------------------//

//SIGNUP

const signupForm = document.getElementById("signup-form");
if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = signupForm.querySelector('input[name="username"]').value;
        const email = signupForm.querySelector('input[name="email"]').value;
        const password = signupForm.querySelector('input[name="password"]').value;
        const rePassword = signupForm.querySelector('input[name="re_password"]').value;

        if (password !== rePassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch("/api/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password })
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Account created! Please log in.");
                signupContainer.style.display = "none";
                loginContainer.style.display = "block";
            } else {
                alert(result.error || "Signup failed");
            }
        } catch (err) {
            console.error("Signup error:", err);
            alert("Server error. Please try again.");
        }
    });
}

//LOGIN

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = loginForm.querySelector('input[name="email"]').value;
        const password = loginForm.querySelector('input[name="password"]').value;

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();
            console.log(result); // debug

            if (response.ok && result.role) {
                // Redirect based on role
                if (result.role === "admin") {
                    window.location.href = "/admin";
                } else {
                    window.location.href = "/home";
                }
            } else {
                alert(result.error || "Login failed");
            }
        } catch (err) {
            console.error("Login error:", err);
            alert("Server error. Please try again.");
        }
    });
}