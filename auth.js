// PATHY JERSEY HUB AUTHENTICATION

const authForm = document.getElementById("authForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");

const heading = document.getElementById("heading");
const submitBtn = document.getElementById("submitBtn");
const switchMode = document.getElementById("switchMode");
const switchText = document.getElementById("switchText");
const message = document.getElementById("message");

let isSignup = false;

// Automatically redirect customers who are already logged in
async function checkExistingSession() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (!error && data.session) {
        window.location.replace("index.html");
    }
}

checkExistingSession();


// Switch between Login and Sign Up
switchMode.addEventListener("click", function () {

    isSignup = !isSignup;

    if (isSignup) {

        heading.textContent = "Create Your Account";

        fullName.style.display = "block";
        fullName.required = true;

        submitBtn.textContent = "Create Account";

        switchText.textContent = "Already have an account?";
        switchMode.textContent = "Login";

    } else {

        heading.textContent = "Welcome Back!";

        fullName.style.display = "none";
        fullName.required = false;

        submitBtn.textContent = "Login";

        switchText.textContent = "Don't have an account?";
        switchMode.textContent = "Sign Up";
    }

    message.textContent = "";
});


// Register or Login
authForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const userEmail = email.value.trim();
    const userPassword = password.value;
    const name = fullName.value.trim();

    message.textContent = "Please wait...";

    submitBtn.disabled = true;

    try {

        if (isSignup) {

            if (!name) {
                throw new Error("Please enter your full name.");
            }

            if (userPassword.length < 8) {
                throw new Error(
                    "Password must be at least 8 characters."
                );
            }

            const { data, error } =
                await supabaseClient.auth.signUp({

                    email: userEmail,
                    password: userPassword,

                    options: {
                        data: {
                            full_name: name
                        },
                        emailRedirectTo:
                            window.location.origin + "/index.html"
                    }

                });

            if (error) throw error;

            if (data.session) {

                message.textContent =
                    "Account created successfully! Opening shop...";

                window.location.replace("index.html");

                return;

            } else {

                message.textContent =
                    "Registration successful! Please verify your email before logging in.";

                authForm.reset();

            }

        } else {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({

                    email: userEmail,
                    password: userPassword

                });

            if (error) throw error;

            if (!data.session) {
                throw new Error("Login session could not be created.");
            }

            message.textContent =
                "Login successful! Opening shop...";

            window.location.replace("index.html");

            return;
        }

    } catch (error) {

        message.textContent = error.message;

    } finally {

        submitBtn.disabled = false;

    }

});
