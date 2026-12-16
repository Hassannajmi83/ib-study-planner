// app.js
// Shared by every page: active nav link, mobile menu, light/dark toggle,
// and the exam date that the home countdown and the planner both read.

const IBHub = (() => {
  const THEME_KEY = "ibhub.theme";
  const EXAM_KEY = "ibhub.examDate";

  function store(key, value){
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* private browsing, ignore */ }
  }
  function read(key){
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, ch => (
      { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]
    ));
  }

  // Exam date is stored as YYYY-MM-DD. Days are counted from local midnight,
  // so the number does not change during the day.
  function getExamDate(){
    const v = read(EXAM_KEY);
    return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  }
  function setExamDate(v){ store(EXAM_KEY, v || null); }
  function daysUntilExam(){
    const v = getExamDate();
    if (!v) return null;
    const [y, m, d] = v.split("-").map(Number);
    const exam = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((exam - today) / 86400000);
  }

  function currentTheme(){
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function applyTheme(theme){
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("themeBtn");
    if (btn){
      btn.textContent = theme === "light" ? "☾" : "☀";
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Active nav link
    let current = window.location.pathname.split("/").pop() || "index.html";
    if (!current.endsWith(".html")) current += ".html";
    const subjectPages = ["bio","chem","physics","math","econ","psych","business","English","history","geo","cs","french"]
      .map(s => s + ".html");
    if (subjectPages.includes(current)) current = "subjects.html";
    document.querySelectorAll(".nav a").forEach(link => {
      const on = link.getAttribute("href") === current;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    // Theme toggle
    applyTheme(currentTheme());
    const themeBtn = document.getElementById("themeBtn");
    if (themeBtn){
      themeBtn.addEventListener("click", () => {
        const next = currentTheme() === "light" ? "dark" : "light";
        applyTheme(next);
        store(THEME_KEY, next);
      });
    }

    // Mobile menu
    const menuBtn = document.getElementById("menuBtn");
    const nav = document.getElementById("siteNav");
    if (menuBtn && nav){
      menuBtn.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.textContent = open ? "✕" : "☰";
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && nav.classList.contains("open")) menuBtn.click();
      });
    }

    // Footer year
    document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
  });

  return { escapeHtml, getExamDate, setExamDate, daysUntilExam };
})();
