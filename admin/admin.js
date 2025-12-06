/* =======================================================
   AYRA FLEX FITNESS — ADMIN PANEL LOGIC
   ======================================================= */

const STORAGE_KEY = "ayraflex_members_db";

/* Load members */
function loadMembers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/* Save members */
function saveMembers(m) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(m));
}

function createMember(data) {
  const id = Date.now().toString();
  const start = new Date();

  let months = 1;
  if (data.plan === "3 Months") months = 3;
  if (data.plan === "6 Months") months = 6;
  if (data.plan === "12 Months") months = 12;

  let end = new Date(start);
  end.setMonth(end.getMonth() + months);

  return {
    id,
    name: data.name,
    phone: data.phone,
    email: data.email,
    goal: data.goal,
    plan: data.plan,
    amount: data.amount,
    paymentStatus: data.paymentStatus,
    startDate: start.toISOString().split("T")[0],
    endDate: end.toISOString().split("T")[0],
    notified: false
  };
}


/* -------------------------
   DASHBOARD
-------------------------- */

function initDashboard() {
  const total = document.getElementById("totalMembers");
  const active = document.getElementById("activePlans");
  const expiring = document.getElementById("expiring");

  if (!total) return;

  const members = loadMembers();
  const today = new Date();

  let activeC = 0;
  let expiringC = 0;

  members.forEach(m => {
    const ed = new Date(m.endDate);
    if (ed >= today) {
      activeC++;

      const daysLeft = Math.ceil((ed - today) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 7) expiringC++;
    }
  });

  total.textContent = members.length;
  active.textContent = activeC;
  expiring.textContent = expiringC;
}

async function checkExpiredMembers() {
  const members = loadMembers();
  const today = new Date();

  for (let m of members) {
    const end = new Date(m.endDate);

    if (end < today && !m.notified) {
      
      // SEND EMAIL
      sendExpiryEmail(m.email, m.name, m.endDate);

      // Mark as notified
      m.notified = true;
    }
  }

  saveMembers(members);
}

/* -------------------------
   ADD MEMBER
-------------------------- */

function initAddMember() {
  const form = document.getElementById("addMemberForm");
  if (!form) return;

  const msg = document.getElementById("msg");

  form.addEventListener("submit", e => {
    e.preventDefault();

    const member = createMember({
      name: form.name.value,
      phone: form.phone.value,
      goal: form.goal.value,
      plan: form.plan.value
    });

    const db = loadMembers();
    db.push(member);
    saveMembers(db);

    msg.textContent = "Member added successfully!";
    msg.className = "message success";

    form.reset();

    setTimeout(() => {
      msg.textContent = "";
    }, 1400);
  });
}

/* -------------------------
   MEMBERS PAGE
-------------------------- */

function initMembersPage() {
  const container = document.getElementById("memberList");
  const search = document.getElementById("search");

  if (!container) return;

  let members = loadMembers();

  function render(query = "") {
    container.innerHTML = "";

    let filtered = members.filter(m =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.phone.includes(query)
    );

    if (filtered.length === 0) {
      container.innerHTML = "<p>No members found.</p>";
      return;
    }

    filtered.forEach(m => {
      let card = document.createElement("div");
      card.className = "member-card";

      let today = new Date();
      let end = new Date(m.endDate);
      let badge = end >= today ? "badge-active" : "badge-expired";
      let txt = end >= today ? "Active" : "Expired";

      card.innerHTML = `
        <div class="member-name">${m.name}</div>
        <div class="member-meta">${m.phone} · ${m.plan}</div>
        <div class="badge ${badge}">${txt}</div>
      `;

      card.onclick = () => {
        window.location.href = `member-profile.html?id=${m.id}`;
      };

      container.appendChild(card);
    });
  }

  render();

  search?.addEventListener("input", () => render(search.value));
}

/* -------------------------
   PROFILE PAGE
-------------------------- */

function initProfilePage() {
  const box = document.getElementById("profileCard");
  if (!box) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const members = loadMembers();
  const member = members.find(m => m.id === id);

  if (!member) {
    box.innerHTML = "<p>Member not found.</p>";
    return;
  }

  let today = new Date();
  let ed = new Date(member.endDate);
  let badge = ed >= today ? "badge-active" : "badge-expired";
  let txt = ed >= today ? "Active" : "Expired";

  box.innerHTML = `
    <div class="profile-header">
      <div>
        <div class="profile-name">${member.name}</div>
        <div class="profile-goal">${member.goal}</div>
      </div>
      <div class="badge ${badge}">${txt}</div>
    </div>

    <div class="profile-section">
      <h3>Contact</h3>
      <p>${member.phone}</p>
    </div>

    <div class="profile-section">
      <h3>Plan Info</h3>
      <p>Plan: ${member.plan}</p>
      <p>Start: ${member.startDate}</p>
      <p>End: ${member.endDate}</p>
    </div>

    <div class="profile-section">
      <button class="btn-danger btn" id="delBtn">Delete Member</button>
    </div>
  `;

  document.getElementById("delBtn").onclick = () => {
    if (!confirm("Delete this member permanently?")) return;
    let updated = members.filter(m => m.id !== id);
    saveMembers(updated);
    window.location.href = "members.html";
  };
}
function sendExpiryEmail(email, name, endDate) {
  emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", {
    user_email: email,
    user_name: name,
    end_date: endDate
  }).then(() => {
    console.log("Expiry email sent to:", email);
  });
}


/* -------------------------
   INIT
-------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  initDashboard();
  initAddMember();
  initMembersPage();
  initProfilePage();
  checkExpiredMembers();  // <-- Auto email trigger
});
