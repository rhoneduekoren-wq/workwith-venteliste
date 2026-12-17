const CONSENT_VERSION = "2026-12-17"; // bump when the consent text changes

const form = document.getElementById("form");
const error = document.getElementById("error");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { url, key } = window.WAITLIST;
  const button = form.querySelector("button");
  button.disabled = true;
  error.hidden = true;

  try {
    if (!url || !key) throw new Error("config.js is empty");
    const headers = { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" };
    if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`; // legacy anon key

    const response = await fetch(`${url}/rest/v1/waitlist`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email: form.email.value.trim().toLowerCase(),
        home_town: form.home_town.value.trim(),
        consent_version: CONSENT_VERSION,
      }),
    });
    // 409 = the email is already on the list
    if (!response.ok && response.status !== 409) throw new Error(`HTTP ${response.status}`);

    form.hidden = true;
    document.getElementById("done").hidden = false;
  } catch (reason) {
    console.error(reason);
    error.textContent = "Det gik ikke. Tjek din forbindelse og prøv igen.";
    error.hidden = false;
    button.disabled = false;
  }
});
