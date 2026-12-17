const CONSENT_VERSION = "2026-12-17"; // bump when the consent text changes

// Is there a mail server behind the domain? Only the domain is sent. If the lookup fails, let the visitor through.
async function domainTakesMail(email) {
  try {
    const domain = new URL(`http://${email.split("@")[1]}`).hostname;
    const lookup = async (type) => {
      const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`, {
        headers: { accept: "application/dns-json" },
        signal: AbortSignal.timeout(3000),
      });
      return response.json();
    };
    const mx = await lookup("MX");
    if (mx.Status === 3) return false; // domain does not exist
    if (mx.Status !== 0) return true;
    const records = (mx.Answer || []).filter((r) => r.type === 15);
    if (records.length) return records.some((r) => r.data !== "0 ."); // "0 ." = accepts no mail
    const a = await lookup("A");
    return a.Status !== 0 || Boolean(a.Answer);
  } catch {
    return true;
  }
}

const form = document.getElementById("form");
const error = document.getElementById("error");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const { url, key } = window.WAITLIST;
  const button = form.querySelector("button");
  button.disabled = true;
  error.hidden = true;
  const email = form.email.value.trim().toLowerCase();

  if (!(await domainTakesMail(email))) {
    error.textContent = "Den e-mail ser ikke rigtig ud. Tjek det, der står efter @.";
    error.hidden = false;
    button.disabled = false;
    return;
  }

  try {
    if (!url || !key) throw new Error("config.js is empty");
    const headers = { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" };
    if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`; // legacy anon key

    const response = await fetch(`${url}/rest/v1/waitlist`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email,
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
