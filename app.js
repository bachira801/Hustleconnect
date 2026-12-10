// HUSTLECONNECT - SUPABASE CONNECTION

const SUPABASE_URL = "https://btqcawizqbuneonmnpwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_PLdLm5eLcJPdhMfIaVa8NA_aB0UyiCw";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Add the authentication section
document.addEventListener("DOMContentLoaded", () => {
  const section = document.createElement("section");

  section.id = "account-section";
  section.style.cssText = `
    max-width: 500px;
    margin: 50px auto;
    padding: 25px;
    background: #fff;
    border-radius: 14px;
    color: #222;
    box-shadow: 0 4px 20px rgba(0,0,0,.08);
  `;

  section.innerHTML = `
    <h2>Join HustleConnect</h2>
    <p>Create an account or sign in to continue.</p>

    <input id="hc-name" placeholder="Full name" style="width:100%;padding:12px;margin:8px 0;box-sizing:border-box;">

    <select id="hc-type" style="width:100%;padding:12px;margin:8px 0;">
      <option value="freelancer">Freelancer</option>
      <option value="customer">Customer</option>
      <option value="both">Both</option>
    </select>

    <input id="hc-email" type="email" placeholder="Email address" style="width:100%;padding:12px;margin:8px 0;box-sizing:border-box;">

    <input id="hc-password" type="password" placeholder="Password (at least 6 characters)" style="width:100%;padding:12px;margin:8px 0;box-sizing:border-box;">

    <button id="hc-register" style="width:100%;padding:13px;margin:8px 0;cursor:pointer;">
      Create Account
    </button>

    <button id="hc-login" style="width:100%;padding:13px;margin:8px 0;cursor:pointer;">
      Log In
    </button>

    <button id="hc-logout" style="width:100%;padding:13px;margin:8px 0;display:none;cursor:pointer;">
      Log Out
    </button>

    <p id="hc-message" role="status" aria-live="polite"></p>
  `;

  const footer = document.querySelector("footer");
  document.body.insertBefore(section, footer || null);

  const message = document.getElementById("hc-message");

  function showMessage(text) {
    message.textContent = text;
  }

  document.getElementById("hc-register").onclick = async () => {
    const name = document.getElementById("hc-name").value.trim();
    const type = document.getElementById("hc-type").value;
    const email = document.getElementById("hc-email").value.trim();
    const password = document.getElementById("hc-password").value;

    if (!name || !email || !password) {
      return showMessage("Please fill in all fields.");
    }

    if (password.length < 6) {
      return showMessage("Password must be at least 6 characters.");
    }

    showMessage("Creating your account...");

    const { error } = await db.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          account_type: type,
          country: "Kenya"
        }
      }
    });

    showMessage(
      error ? error.message :
      "Registration successful! Check your email if confirmation is required."
    );
  };

  document.getElementById("hc-login").onclick = async () => {
    const email = document.getElementById("hc-email").value.trim();
    const password = document.getElementById("hc-password").value;

    if (!email || !password) {
      return showMessage("Enter your email and password.");
    }

    showMessage("Signing in...");

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    showMessage(error ? error.message : "Welcome back!");
  };

  document.getElementById("hc-logout").onclick = async () => {
    const { error } = await db.auth.signOut();
    showMessage(error ? error.message : "You have logged out.");
  };

  db.auth.onAuthStateChange((_event, session) => {
    document.getElementById("hc-logout").style.display =
      session ? "block" : "none";

    document.getElementById("hc-login").style.display =
      session ? "none" : "block";

    document.getElementById("hc-register").style.display =
      session ? "none" : "block";

    document.getElementById("hc-name").style.display =
      session ? "none" : "block";

    document.getElementById("hc-type").style.display =
      session ? "none" : "block";

    showMessage(
      session ? "You are signed in!" : "You are not signed in."
    );
  });
});
