const SUPABASE_URL = "https://wpouyogwpqcbfsfvrkvq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AHtluwCuNhUwBAKKET9uaA_E58B07yK";

const $ = (id) => document.getElementById(id);
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
$("beats").innerHTML = Array.from({ length: 16 }, (_, i) => `<use href="#beat" x="${i * 128}"/>`).join("");

/* ---------- display settings ---------- */
const DEF = { theme: "auto", accent: "214", size: "100", blur: "18", easy: false, hc: false, rm: false };
let prefs = { ...DEF };
try { Object.assign(prefs, JSON.parse(store.get("physio-prefs") || "{}")); } catch (e) {}
const mq = (q) => matchMedia(q).matches;
function apply() {
  const r = document.documentElement, p = prefs;
  r.dataset.mode = (p.theme === "dark" || (p.theme === "auto" && mq("(prefers-color-scheme: dark)"))) ? "dark" : "light";
  r.dataset.hc = (p.hc || mq("(prefers-contrast: more)")) ? "1" : "0";
  r.dataset.rm = (p.rm || mq("(prefers-reduced-motion: reduce)")) ? "1" : "0";
  r.dataset.font = p.easy ? "easy" : "";
  r.style.setProperty("--h", p.accent); r.style.setProperty("--blur", p.blur + "px"); r.style.fontSize = p.size + "%";
  store.set("physio-prefs", JSON.stringify(p));
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", apply);
apply();

const GROUPS = [
  ["theme", "Theme", [["auto", "Match my phone"], ["light", "Light"], ["dark", "Dark"]]],
  ["accent", "Accent colour", [["214", "Marine blue"], ["195", "Cyan"], ["172", "Teal"], ["145", "Green"], ["42", "Gold"], ["24", "Orange"], ["355", "Red"], ["330", "Rose"], ["285", "Purple"], ["240", "Indigo"]]],
  ["size", "Text size", [["90", "Small"], ["100", "Default"], ["115", "Large"], ["130", "Extra large"]]],
];
function buildSettings() {
  let h = GROUPS.map(([k, t, o]) => `<fieldset><legend>${t}</legend><div class="opts">${o.map(([v, l]) =>
    `<label class="opt"><input type="radio" name="${k}" value="${v}" ${prefs[k] === v ? "checked" : ""}><span>${k === "accent" ? `<i class="dot" style="--d:${v}"></i>` : ""}${l}</span></label>`).join("")}</div></fieldset>`).join("");
  h += [["easy", "Easy-to-read font"], ["hc", "High contrast"], ["rm", "Reduce motion"]].map(([k, l]) =>
    `<label class="chk"><input type="checkbox" data-k="${k}" ${prefs[k] ? "checked" : ""}> ${l}</label>`).join("");
  $("opts").innerHTML = h;
}
$("opts").addEventListener("change", (e) => {
  const t = e.target;
  if (t.type === "radio") prefs[t.name] = t.value;
  else if (t.type === "checkbox") prefs[t.dataset.k] = t.checked;
  apply();
});
function openSettings() { buildSettings(); $("settings").showModal(); }
$("done").onclick = () => $("settings").close();
$("reset").onclick = () => { prefs = { ...DEF }; apply(); buildSettings(); };
$("settings").addEventListener("click", (e) => { if (e.target === $("settings")) $("settings").close(); });

/* ---------- views ---------- */
const F = (id, l, t = "text", ac = "", x = "") => `<label for="${id}">${l}</label><div class="${t === "password" ? "pw" : ""}"><input id="${id}" type="${t}" autocomplete="${ac}" required ${x}>${
  t === "password" ? `<button type="button" class="eye" data-for="${id}" aria-pressed="false" aria-label="Show password">Show</button>` : ""}</div>`;
const V = (n, title, body) => `<section id="v-${n}" class="glass card view" hidden aria-labelledby="t-${n}"><h2 id="t-${n}">${title}</h2><form id="f-${n}">${body}<p class="status" id="s-${n}" role="status" aria-live="polite"></p></form></section>`;
const B = (id, t) => `<button class="btn" id="${id}" type="submit">${t}</button>`;
const L = (id, t) => `<button type="button" class="link" id="${id}">${t}</button>`;
$("views").innerHTML =
  V("login", "Welcome", `<p class="hint" style="margin:0 0 4px">Students: use your matric number and password, or your email once you have added it. Reviewers: use your email.</p>` +
    `<div class="seg" role="group" aria-label="Sign-in method"><button type="button" id="m-pw" aria-pressed="true">Password</button><button type="button" id="m-otp" aria-pressed="false">Email code</button></div>` +
    F("li-e", "Matric number or email", "text", "username", 'autocapitalize="none" spellcheck="false"') + `<div id="pwbox">` + F("li-p", "Password", "password", "current-password") + `</div>` +
    `<label class="chk"><input type="checkbox" id="li-r"> Remember me on this device</label>` + B("li-b", "Log in") +
    `<div class="or"><span>or</span></div><div class="social"><button type="button" class="sbtn" id="guest-btn">Continue as a guest</button></div>` +
    `<div class="row">${L("to-forgot", "Forgot password?")}</div>`) +
  V("force", "Choose your own password", `<p>For your security, replace your matric-number password before you continue.</p>` +
    F("fc-p", "New password", "password", "new-password", 'minlength="8"') + `<p class="hint">At least 8 characters.</p>` + F("fc-c", "Confirm new password", "password", "new-password") +
    B("fc-b", "Save and continue") + `<div class="row">${L("fc-out", "Log out")}</div>`) +
  V("profile", "Your details", `<p class="hint" style="margin:0 0 4px">Tell us a little about yourself so reviewers know who you are.</p>` +
    F("pf-name", "Full name", "text", "name") +
    `<label for="pf-level">Level</label><select id="pf-level" required><option value="">Choose your level</option>${[100, 200, 300, 400, 500, 600].map((l) => `<option>${l}</option>`).join("")}</select>` +
    F("pf-phone", "Phone number", "tel", "tel", 'inputmode="tel" pattern="\\+?[0-9 ]{7,20}"') +
    `<label for="pf-email">Email</label><input id="pf-email" type="email" autocomplete="email" required><p class="hint">Lets you reset your password yourself. We email a code to confirm it. After that, log in with this email.</p>` +
    `<label for="pf-user">Username (optional)</label><input id="pf-user" type="text" maxlength="30" minlength="3" autocomplete="nickname"><p class="hint">Shown on your feedback. Leave blank to use your name.</p>` +
    B("pf-b", "Save details") + `<div class="row">${L("pf-back", "Back")}</div>`) +
  V("verify", "Check your email", `<p>We sent a 6-digit code to <strong id="vf-to"></strong>.</p>` + F("code", "Code", "text", "one-time-code", 'inputmode="numeric" maxlength="10"') +
    B("vf-b", "Confirm email") + `<div class="row">${L("vf-resend", "Resend code")}${L("vf-back", "Back")}</div>`) +
  V("forgot", "Reset password", `<p class="hint">Enter the email on your account. Students: use the email you added to your details. No email added? Ask an admin to reset your password.</p>` + F("fg-e", "Email", "email", "email") + B("fg-b", "Send reset code") + `<div class="row">${L("fg-back", "Back to log in")}</div>`) +
  V("reset", "Choose a new password", `<p>Enter the code we emailed and a new password.</p>` + F("rs-code", "Code", "text", "one-time-code", 'inputmode="numeric" maxlength="10"') +
    F("rs-p", "New password", "password", "new-password", 'minlength="8"') + B("rs-b", "Save new password") + `<div class="row">${L("rs-back", "Back to log in")}</div>`);

document.addEventListener("click", (e) => {
  const b = e.target.closest(".eye"); if (!b) return;
  const i = $(b.dataset.for), show = i.type === "password";
  i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show";
  b.setAttribute("aria-pressed", show); b.setAttribute("aria-label", show ? "Hide password" : "Show password");
});
function view(n, focus = true) {
  document.querySelectorAll(".view").forEach((v) => v.hidden = true);
  $("app").hidden = true;
  if (n === "app") { $("app").hidden = false; return; }
  $("v-" + n).hidden = false;
  if (focus) { const i = $("v-" + n).querySelector("input"); if (i) i.focus(); }
}
const say = (n, t, k = "") => { const s = $("s-" + n); s.textContent = t; s.className = "status " + k; };
const nice = (m) => /invalid login/i.test(m) ? "Wrong login details. If you added an email to your account, log in with that email instead of your matric number." : /rate limit|too many|seconds/i.test(m) ? "Too many attempts. Wait a few minutes and try again." : m;
async function run(btn, n, fn) {
  btn.disabled = true; say(n, "Working…");
  try { await fn(); } catch (e) { say(n, nice(e.message || String(e)), "error"); }
  btn.disabled = false;
}
const go = (id, n) => $(id).addEventListener("click", () => view(n));
go("to-forgot", "forgot"); go("fg-back", "login"); go("rs-back", "login");

/* ---------- Supabase ---------- */
let vtype = "signup", otpMode = false, isRev = false, isGuest = false, profile = null, db = null, navReady = false, email = "", currentUser, lastSession = null, recovering = false;
let remember = store.get("physio-remember") !== "0";
// Keeps the session across visits only when "Remember me" is ticked
const authStorage = {
  getItem: (k) => { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k); } catch (e) { return null; } },
  setItem: (k, v) => { try { const a = remember ? localStorage : sessionStorage, o = remember ? sessionStorage : localStorage; a.setItem(k, v); o.removeItem(k); } catch (e) {} },
  removeItem: (k) => { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} },
};
$("li-r").checked = remember;

if (SUPABASE_URL.startsWith("YOUR_") || SUPABASE_ANON_KEY.startsWith("YOUR_")) { $("setup").hidden = false; }
else {
  db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { storage: authStorage, persistSession: true, autoRefreshToken: true } });
  db.auth.onAuthStateChange((_e, session) => {
    lastSession = session;
    const uid = session ? session.user.id : null;
    if (uid === currentUser) return;
    currentUser = uid;
    if (recovering) return;
    setTimeout(() => render(session), 0); // keeps Supabase calls out of the listener
  });
}

async function render(session) {
  navReady = false;
  if (!session) { $("form").reset(); $("status").textContent = ""; view("login", false); return; }
  const md = session.user.user_metadata || {};
  if (md.must_change) { view("force"); return; }
  isGuest = !!session.user.is_anonymous;
  $("who").textContent = isGuest ? "Browsing as a guest" : "Logged in as " + (md.full_name || md.matric || session.user.email);
  const { data } = await db.from("reviewers").select("email").maybeSingle();
  isRev = !!data; profile = null;
  if (!isRev && !isGuest) {
    const r = await db.from("profiles").select("*").eq("user_id", session.user.id).maybeSingle();
    profile = r.data;
    if (!profile) { showProfile(false); return; }
    $("who").textContent = "Logged in as " + (profile.username || profile.full_name);
  }
  $("badge").textContent = isRev ? "Reviewer" : isGuest ? "Guest" : "Student";
  $("nform").hidden = !isRev;
  $("anon").checked = isGuest; $("anon").disabled = isGuest; prefill();
  navReady = true; view("app", false); tab(isRev ? "inbox" : "send");
  loadNotices(); if (isRev) loadFeedback(); else if (!isGuest) loadMessages();
}

const DOMAIN = "@physio.example.com";   // internal address for matric logins; never receives mail
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const toEmail = (v) => { v = v.trim(); return v.includes("@") ? v : norm(v) + DOMAIN; };
const ident = (e) => e.endsWith(DOMAIN) ? "Matric " + e.split("@")[0].toUpperCase() : e;
$("f-login").addEventListener("submit", (e) => { e.preventDefault(); run($("li-b"), "login", async () => {
  remember = $("li-r").checked; store.set("physio-remember", remember ? "1" : "0");
  const typed = $("li-e").value.trim(); email = toEmail(typed);
  if (otpMode) {
    if (!typed.includes("@")) throw new Error("Email codes need a real email address. Students: use your password.");
    const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) throw error;
    vtype = "email"; $("vf-to").textContent = email; view("verify"); say("login", ""); say("verify", "Code sent. Check your inbox.", "ok"); return;
  }
  const pw = $("li-p").value;
  let { error } = await db.auth.signInWithPassword({ email, password: pw });
  // students may type their matric with capitals or a slash; the stored password is the plain lowercase form
  if (error && !typed.includes("@") && norm(pw) === norm(typed) && pw !== norm(pw)) ({ error } = await db.auth.signInWithPassword({ email, password: norm(pw) }));
  if (error) throw error;
  $("li-p").value = ""; say("login", "");
}); });

$("f-force").addEventListener("submit", (e) => { e.preventDefault(); run($("fc-b"), "force", async () => {
  const p = $("fc-p").value;
  if (p.length < 8) throw new Error("Use at least 8 characters.");
  if (p !== $("fc-c").value) throw new Error("The passwords don't match.");
  if (norm(p) === lastSession.user.email.split("@")[0]) throw new Error("Choose something different from your matric number.");
  const { error } = await db.auth.updateUser({ password: p, data: { must_change: false } });
  if (error) throw error;
  $("fc-p").value = ""; $("fc-c").value = ""; say("force", "");
  const { data } = await db.auth.getSession(); render(data.session);
}); });
$("fc-out").onclick = () => db.auth.signOut();

$("f-verify").addEventListener("submit", (e) => { e.preventDefault(); run($("vf-b"), "verify", async () => {
  const { error } = await db.auth.verifyOtp({ email, token: $("code").value.trim(), type: vtype });
  if (error) throw new Error("That code didn't work. Check it or resend.");
  $("code").value = ""; say("verify", "");
  if (vtype === "email_change") { const { data } = await db.auth.getSession(); lastSession = data.session; render(data.session); }
}); });
$("vf-back").onclick = () => vtype === "email_change" ? render(lastSession) : view("login");

$("vf-resend").addEventListener("click", async () => {
  const b = $("vf-resend"); b.disabled = true; setTimeout(() => b.disabled = false, 30000);
  const { error } = vtype === "email" ? await db.auth.signInWithOtp({ email }) : await db.auth.resend({ type: vtype, email });
  say("verify", error ? nice(error.message) : "New code sent.", error ? "error" : "ok");
});

$("f-forgot").addEventListener("submit", (e) => { e.preventDefault(); run($("fg-b"), "forgot", async () => {
  email = $("fg-e").value.trim();
  const { error } = await db.auth.resetPasswordForEmail(email);
  if (error) throw error;
  view("reset"); say("forgot", ""); say("reset", "If that email has an account, a code is on its way.", "ok");
}); });

$("f-reset").addEventListener("submit", (e) => { e.preventDefault(); run($("rs-b"), "reset", async () => {
  if ($("rs-p").value.length < 8) throw new Error("Use at least 8 characters.");
  recovering = true;
  try {
    let r = await db.auth.verifyOtp({ email, token: $("rs-code").value.trim(), type: "recovery" });
    if (r.error) throw new Error("That code didn't work. Check it or request a new one.");
    r = await db.auth.updateUser({ password: $("rs-p").value });
    if (r.error) { await db.auth.signOut(); throw r.error; }
  } finally { recovering = false; }
  $("rs-code").value = ""; $("rs-p").value = ""; say("reset", "");
  render(lastSession);
}); });
/* ---------- feedback ---------- */

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const s = $("status"), say2 = (t, k = "") => { s.textContent = t; s.className = "status " + k; };
  if (!$("topic").value.trim()) return say2("Add a topic for your feedback.", "error");
  $("send").disabled = true; say2("Sending…");
  const { error } = await db.from("feedback").insert({ name: $("anon").checked ? null : clean($("name").value.trim()) || null, topic: clean($("topic").value.trim()), message: clean($("message").value.trim()), anonymous: $("anon").checked });
  $("send").disabled = false;
  if (error) return say2("Couldn't send: " + error.message, "error");
  say2("Thanks! Your feedback was sent.", "ok");
  const hero = document.querySelector(".hero"); hero.classList.add("beat"); setTimeout(() => hero.classList.remove("beat"), 1200);
  $("form").reset(); $("anon").checked = isGuest; prefill();
  if (isRev) loadFeedback();
});

async function loadFeedback() {
  const list = $("list");
  const { data, error } = await db.from("feedback").select("id, name, email, topic, message, created_at").order("created_at", { ascending: false }).limit(100);
  list.innerHTML = "";
  if (error) { list.innerHTML = '<p class="empty">Couldn\'t load feedback.</p>'; return; }
  if (!data.length) { list.innerHTML = '<p class="empty">No feedback yet.</p>'; return; }
  for (const [i, row] of data.entries()) {
    const el = document.createElement("article");
    el.className = "entry glass"; el.style.animationDelay = Math.min(i * 70, 700) + "ms";
    const top = document.createElement("div"); top.className = "top2";
    const who = document.createElement("span"); who.textContent = clean(row.name || "Anonymous") + (row.email === "anonymous" ? "" : " (" + ident(row.email) + ")");
    const chip = mk("span", "chip", clean(row.topic || "No topic")); top.append(who, chip);
    const msg = document.createElement("p"); msg.textContent = clean(row.message);
    const meta = document.createElement("div"); meta.className = "meta";
    const when = document.createElement("span"); when.textContent = new Date(row.created_at).toLocaleString();
    const del = document.createElement("button"); del.type = "button"; del.className = "link"; del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete feedback from " + (row.name || "Anonymous"));
    del.onclick = async () => {
      if (!confirm("Delete this feedback?")) return;
      const { error } = await db.from("feedback").delete().eq("id", row.id);
      if (error) alert("Couldn't delete: " + error.message); else { el.classList.add("leaving"); setTimeout(loadFeedback, 300); }
    };
    const rp = mk("button", "link", "Reply privately"); rp.type = "button";
    rp.onclick = () => {
      if (el.querySelector("form")) return el.querySelector("textarea").focus();
      const f = document.createElement("form");
      f.innerHTML = '<label>Private reply</label><textarea maxlength="2000" required></textarea><button class="btn" type="submit">Send reply</button><p class="status" role="status" aria-live="polite"></p>';
      f.querySelector("label").textContent = "Private reply to " + (row.name || ident(row.email));
      f.onsubmit = async (ev) => { ev.preventDefault(); const s = f.querySelector(".status");
        const { error } = await db.from("messages").insert({ to_email: row.email, body: clean(f.querySelector("textarea").value.trim()) });
        s.textContent = error ? "Couldn't send: " + error.message : "Reply sent."; s.className = "status " + (error ? "error" : "ok"); if (!error) f.querySelector("textarea").value = ""; };
      el.append(f); f.querySelector("textarea").focus();
    };
    meta.append(when, ...(row.email === "anonymous" ? [] : [rp]), del); el.append(top, msg, meta); list.appendChild(el);
  }
}

/* ---------- tabs, notice board, messages, sign-in options ---------- */
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const TABS = { inbox: "Inbox", notices: "Notice board", send: "Send feedback", messages: "Messages", profile: "My profile" };
let curTab = "send";
function buildMenu() {
  const items = [];
  if (navReady) (isRev ? ["inbox", "notices", "send"] : isGuest ? ["send", "notices"] : ["send", "notices", "messages", "profile"]).forEach((k) => items.push([k, TABS[k]]));
  if (items.length) items.push(["-"]);
  items.push(["settings", "Display settings"]);
  if (lastSession) items.push(["logout", "Log out"]);
  $("menu").innerHTML = items.map(([k, t]) => k === "-" ? '<div class="sep" role="separator"></div>' : `<button type="button" role="menuitem" data-a="${k}"${k === curTab ? ' aria-current="page"' : ""}>${t}</button>`).join("");
}
function tab(k) { curTab = k; document.querySelectorAll(".panel").forEach((p) => p.hidden = p.id !== "p-" + k); }
function closeMenu() { $("menu").hidden = true; $("menu-btn").setAttribute("aria-expanded", "false"); }
function openMenu() { buildMenu(); $("menu").hidden = false; $("menu-btn").setAttribute("aria-expanded", "true"); const f = $("menu").querySelector("button"); if (f) f.focus(); }
$("menu-btn").onclick = (e) => { e.stopPropagation(); $("menu").hidden ? openMenu() : closeMenu(); };
$("menu").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const a = b.dataset.a; closeMenu();
  if (a === "settings") openSettings(); else if (a === "logout") db.auth.signOut(); else if (a === "profile") showProfile(true); else { view("app", false); tab(a); }
});
document.addEventListener("click", (e) => { if (!e.target.closest(".menu-wrap")) closeMenu(); });
document.addEventListener("keydown", (e) => {
  if ($("menu").hidden) return;
  if (e.key === "Escape") { closeMenu(); $("menu-btn").focus(); }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const b = [...$("menu").querySelectorAll("button")], i = b.indexOf(document.activeElement); b[(i + (e.key === "ArrowDown" ? 1 : -1) + b.length) % b.length].focus(); }
});

async function loadNotices() {
  const l = $("nlist");
  const { data, error } = await db.from("notices").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(50);
  l.innerHTML = "";
  if (error || !data.length) { l.innerHTML = '<p class="empty">No notices yet.</p>'; return; }
  for (const n of data) {
    const el = mk("article", "entry glass"), m = mk("div", "meta");
    m.append(mk("span", "", new Date(n.created_at).toLocaleDateString()));
    if (isRev) {
      const d = mk("button", "link", "Delete"); d.type = "button"; d.setAttribute("aria-label", "Delete notice " + n.title);
      d.onclick = async () => { if (!confirm("Delete this notice?")) return; const r = await db.from("notices").delete().eq("id", n.id); if (!r.error) loadNotices(); };
      m.append(d);
    }
    el.append(mk("h3", "", clean(n.title)), mk("p", "", clean(n.body)), m); l.append(el);
  }
}
$("nform").addEventListener("submit", async (e) => {
  e.preventDefault(); $("nb").disabled = true;
  const { error } = await db.from("notices").insert({ title: clean($("nt").value.trim()), body: clean($("nbody").value.trim()) });
  $("nb").disabled = false;
  $("ns").textContent = error ? "Couldn't post: " + error.message : "Notice posted."; $("ns").className = "status " + (error ? "error" : "ok");
  if (!error) { $("nform").reset(); loadNotices(); }
});
async function loadMessages() {
  const l = $("mlist");
  const { data, error } = await db.from("messages").select("id, body, created_at").order("created_at", { ascending: false }).limit(50);
  l.innerHTML = "";
  if (error || !data.length) { l.innerHTML = '<p class="empty">No messages yet. Replies from reviewers appear here.</p>'; return; }
  for (const x of data) { const el = mk("article", "entry glass"); el.append(mk("p", "", clean(x.body)), mk("div", "meta", "From a reviewer, " + new Date(x.created_at).toLocaleDateString())); l.append(el); }
}

function setMethod(otp) {
  otpMode = otp; $("pwbox").hidden = otp; $("li-p").required = !otp; $("li-b").textContent = otp ? "Email me a code" : "Log in";
  $("m-pw").setAttribute("aria-pressed", !otp); $("m-otp").setAttribute("aria-pressed", otp);
}
$("m-pw").onclick = () => setMethod(false); $("m-otp").onclick = () => setMethod(true);
$("guest-btn").onclick = async () => {
  remember = false; // guests are never remembered
  const { error } = await db.auth.signInAnonymously();
  if (error) say("login", /not allowed|disabled|anonymous/i.test(error.message) ? "Guest access isn't switched on yet." : nice(error.message), "error");
};

/* ---------- profanity filter, details form, guests ---------- */
const BAD = /(?<![a-z])(fuck[a-z]*|shit(?:s|ty|head|ting)?|bitch[a-z]*|bastard[a-z]*|asshole[a-z]*|dickhead[a-z]*|cunt[a-z]*|whore[a-z]*|slut[a-z]*|nigger[a-z]*|nigga[a-z]*|moron(?:s|ic)?|idiot[a-z]*|mumu|olodo|ashawo|oloshi)(?![a-z])/gi;
const clean = (s) => String(s == null ? "" : s).replace(BAD, (w) => w[0] + "*".repeat(w.length - 1));
const prefill = () => { $("name").value = profile && profile.username ? profile.username : ""; };
function showProfile(editing) {
  view("profile");
  const p = profile || {};
  $("pf-name").value = p.full_name || ""; $("pf-level").value = p.level || ""; $("pf-phone").value = p.phone || "";
  $("pf-email").value = p.contact_email || ""; $("pf-user").value = p.username || "";
  $("pf-back").hidden = !editing; say("profile", "");
}
$("pf-back").onclick = () => view("app");
$("f-profile").addEventListener("submit", (e) => { e.preventDefault(); run($("pf-b"), "profile", async () => {
  const username = $("pf-user").value.trim();
  if (username && clean(username) !== username) throw new Error("Please choose a different username.");
  const row = { user_id: lastSession.user.id, full_name: $("pf-name").value.trim(), level: $("pf-level").value, phone: $("pf-phone").value.trim(),
    contact_email: $("pf-email").value.trim() || null, username: username || null, updated_at: new Date().toISOString() };
  const { error } = await db.from("profiles").upsert(row, { onConflict: "user_id" });
  if (error) throw new Error(/duplicate|unique/i.test(error.message) ? "That username is taken. Try another." : error.message);
  say("profile", "");
  if (row.contact_email && lastSession.user.email.toLowerCase() !== row.contact_email.toLowerCase()) {
    // make this email the account email so "Forgot password" can reach the student
    const r = await db.auth.updateUser({ email: row.contact_email });
    if (r.error) throw new Error(/already|registered|exists/i.test(r.error.message) ? "That email is already used by another account." : r.error.message);
    vtype = "email_change"; email = row.contact_email; $("vf-to").textContent = email; view("verify");
    say("verify", "We sent a code to confirm your email. Enter it to finish.", "ok"); return;
  }
  render(lastSession);
}); });
      
