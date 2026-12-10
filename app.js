
// HUSTLECONNECT - SUPABASE AUTHENTICATION

const SUPABASE_URL = "https://btqcawizqbuneonmnpwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_PLdLm5eLcJPdhMfIaVa8NA_aB0UyiCw";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

document.addEventListener("DOMContentLoaded", async () => {
  const authView = document.getElementById("authView");
  const appView = document.getElementById("appView");
  const nav = document.getElementById("nav");
  const authMessage = document.getElementById("authMessage");
  const setupNotice = document.getElementById("setupNotice");

  function showMessage(message, type = "") {
    authMessage.textContent = message;
    authMessage.className = type ? `notice ${type}` : "notice";
  }

  function updateScreen(session) {
    const signedIn = !!session;

    authView.classList.toggle("hidden", signedIn);
    appView.classList.toggle("hidden", !signedIn);
    nav.classList.toggle("hidden", !signedIn);

    if (setupNotice) {
      setupNotice.classList.add("hidden");
    }

    if (signedIn) {
      const name =
        session.user.user_metadata?.full_name || "there";

      document.getElementById("welcomeTitle").textContent =
        `Welcome, ${name}!`;
    }
  }

  // CREATE ACCOUNT
  document.getElementById("signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const country = document.getElementById("signupCountry").value;
    const role = document.getElementById("signupRole").value;

    if (password.length < 8) {
      return showMessage("Your password must contain at least 8 characters.", "error");
    }

    const button = event.submitter;
    button.disabled = true;
    button.textContent = "Creating account...";

    showMessage("Creating your account...");

    try {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "https://bachira801.github.io/Hustleconnect/",
          data: {
            full_name: name,
            country: country,
            account_type: role
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        updateScreen(data.session);
        showMessage("Your account has been created successfully!", "success");
      } else {
        showMessage(
          "Account created! Please check your email and confirm your account before logging in.",
          "success"
        );
      }
    } catch (error) {
      showMessage(error.message || "Account creation failed.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Create account";
    }
  });

  // LOG IN
  document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const button = event.submitter;

    button.disabled = true;
    button.textContent = "Logging in...";

    showMessage("Signing in...");

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      updateScreen(data.session);
      showMessage("Welcome back!", "success");
    } catch (error) {
      showMessage(error.message || "Login failed.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Log in";
    }
  });

  // LOG OUT
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    updateScreen(null);
    showMessage("You have logged out successfully.", "success");
  });

  // CHECK EXISTING LOGIN
  const { data } = await db.auth.getSession();
  updateScreen(data.session);

  // WATCH LOGIN STATUS
  db.auth.onAuthStateChange((event, session) => {
    updateScreen(session);

    if (event === "SIGNED_IN") {
      showMessage("You are signed in!", "success");
    }
  });
});
