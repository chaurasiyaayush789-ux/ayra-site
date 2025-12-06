/* =======================================================
   AYRA FLEX FITNESS – FINAL SCRIPT.JS
   Clean · Fast · Error-Free
======================================================= */

/* -----------------------------
   1) MOBILE NAVIGATION TOGGLE
----------------------------- */
const navToggle = document.getElementById("navToggle");
const navMobile = document.getElementById("navMobile");

if (navToggle && navMobile) {
  navToggle.addEventListener("click", () => {
    navMobile.classList.toggle("open");

    if (navMobile.classList.contains("open")) {
      navMobile.style.maxHeight = navMobile.scrollHeight + "px";
    } else {
      navMobile.style.maxHeight = "0px";
    }
  });
}

/* -----------------------------
   2) DYNAMIC YEAR IN FOOTER
----------------------------- */
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

/* -----------------------------
   3) SIMPLE PAGE REDIRECT HELPER
----------------------------- */
function goTo(url) {
  window.location.href = url;
}

/* -----------------------------
   4) PLAN CARD CLICK HANDLING
   Works on index.html + plans.html
----------------------------- */

const planCards = document.querySelectorAll(".plan-card");

planCards.forEach(card => {
  card.style.pointerEvents = "auto";

  card.addEventListener("click", () => {
    // Clicking any plan card always sends to plans page
    window.location.href = "plans.html";
  });
});

/* -----------------------------
   5) SMOOTH SCROLL (Optional enhancement)
----------------------------- */
const scrollLinks = document.querySelectorAll("a[href^='#']");

scrollLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});
