/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- View switching ---------- */
let currentTicker = "AAPL";

function switchView(view) {
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
  closeMobileSidebar();

  if (view === "dashboard") {
    TV.marketOverview();
    TV.hotlists();
    TV.heatmap();
  }
  if (view === "stocks") {
    loadStockView(currentTicker);
  }
  if (view === "news") {
    TV.newsTimeline();
    TV.econCalendar();
  }
  if (view === "ai") {
    AI.renderPortfolioRisk();
  }
}

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

/* ---------- Mobile sidebar ---------- */
function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarScrim").classList.remove("show");
}
document.getElementById("mobileNavToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarScrim").classList.add("show");
});
document.getElementById("sidebarScrim").addEventListener("click", closeMobileSidebar);

/* ---------- Theme toggle ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☾" : "☀";
  document.getElementById("themeLabel").textContent = theme === "dark" ? "Dark Mode" : "Light Mode";
  localStorage.setItem("stockpulse_theme", theme);
  TV.reloadAllForTheme();
}
document.getElementById("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

/* ---------- Stock detail view ---------- */
function renderSymbolPicker() {
  const wrap = document.getElementById("symbolPicker");
  wrap.innerHTML = "";
  UNIVERSE.forEach((s) => {
    const chip = document.createElement("button");
    chip.className = "symbol-chip" + (s.ticker === currentTicker ? " active" : "");
    chip.textContent = s.ticker;
    chip.addEventListener("click", () => loadStockView(s.ticker));
    wrap.appendChild(chip);
  });
}

function updateStockHeader(ticker) {
  const s = PriceEngine.get(ticker);
  if (!s) return;
  document.getElementById("stockName").textContent = s.name;
  document.getElementById("stockTicker").textContent = s.ticker;
  document.getElementById("stockPrice").textContent = "$" + s.price.toFixed(2);
  const change = PriceEngine.changePct(ticker);
  const changeEl = document.getElementById("stockChange");
  changeEl.textContent = `${change >= 0 ? "+" : ""}${change.toFixed(2)}% today`;
  changeEl.className = "stock-change " + (change >= 0 ? "up" : "down");
}

function loadStockView(ticker) {
  currentTicker = ticker;
  renderSymbolPicker();
  updateStockHeader(ticker);
  TV.advancedChart(ticker);
  TV.symbolInfo(ticker);
  TV.technicalAnalysis(ticker);
  TV.companyProfile(ticker);
  TV.fundamentals(ticker);
  TV.symbolNews(ticker);
}

document.getElementById("addToWatchlistBtn").addEventListener("click", () => {
  Watchlist.populateTickerSelect();
  document.getElementById("watchTicker").value = currentTicker;
  switchView("watchlist");
  showToast(`Ready to add ${currentTicker} — pick a list and confirm.`);
});
document.getElementById("addToPortfolioBtn").addEventListener("click", () => {
  document.getElementById("holdingTicker").value = currentTicker;
  switchView("portfolio");
  showToast(`Ready to add ${currentTicker} to your portfolio.`);
});

/* ---------- Global search ---------- */
const searchInput = document.getElementById("globalSearch");
const searchResults = document.getElementById("searchResults");

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchResults.hidden = true; return; }
  const matches = UNIVERSE.filter((u) => u.ticker.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)).slice(0, 8);
  if (matches.length === 0) { searchResults.hidden = true; return; }
  searchResults.innerHTML = matches.map((u) =>
    `<div class="search-result-item" data-ticker="${u.ticker}"><span>${u.ticker} — ${u.name}</span><span>${u.sector}</span></div>`
  ).join("");
  searchResults.hidden = false;
  searchResults.querySelectorAll(".search-result-item").forEach((item) => {
    item.addEventListener("click", () => {
      searchInput.value = "";
      searchResults.hidden = true;
      switchView("stocks");
      loadStockView(item.dataset.ticker);
    });
  });
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".topbar-search")) searchResults.hidden = true;
});

/* ---------- Market status (real local-time based exchange clock) ---------- */
function renderMarketStatus() {
  const now = new Date();
  const nyHour = getHourInTz(now, "America/New_York");
  const isWeekday = now.getUTCDay() !== 0 && now.getUTCDay() !== 6;
  const nyOpen = isWeekday && nyHour >= 9.5 && nyHour < 16;

  const statusEl = document.getElementById("marketStatus");
  statusEl.innerHTML = `<span class="dot ${nyOpen ? "open" : "closed"}"></span>NYSE/NASDAQ ${nyOpen ? "Open" : "Closed"}`;

  const row = document.getElementById("exchangeStatusRow");
  if (row) {
    row.innerHTML = EXCHANGES.map((ex) => {
      const hour = getHourInTz(now, ex.tz);
      const open = isWeekday && hour >= ex.open && hour < ex.close;
      const timeStr = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", timeZone: ex.tz }).format(now);
      return `<div class="glass-card exchange-chip">
        <span class="ex-name">${ex.name}</span>
        <span class="ex-time">${timeStr} · ${ex.city}</span>
        <span class="ex-badge ${open ? "open" : "closed"}">${open ? "OPEN" : "CLOSED"}</span>
      </div>`;
    }).join("");
  }
}
function getHourInTz(date, tz) {
  const str = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "numeric", hour12: false, timeZone: tz }).format(date);
  const [h, m] = str.split(":").map(Number);
  return h + m / 60;
}

/* ---------- Auth modal ---------- */
const authOverlay = document.getElementById("authOverlay");
function openAuth(tab = "login") {
  authOverlay.classList.add("show");
  switchAuthTab(tab);
}
function closeAuth() { authOverlay.classList.remove("show"); }
function switchAuthTab(tab) {
  document.querySelectorAll(".modal-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === tab));
  document.getElementById("loginForm").hidden = tab !== "login";
  document.getElementById("signupForm").hidden = tab !== "signup";
}
document.querySelectorAll(".modal-tab").forEach((t) => t.addEventListener("click", () => switchAuthTab(t.dataset.tab)));
document.getElementById("authClose").addEventListener("click", closeAuth);
authOverlay.addEventListener("click", (e) => { if (e.target === authOverlay) closeAuth(); });

function updateAuthButton() {
  const btn = document.getElementById("authBtn");
  const user = Auth.currentUser();
  if (user) {
    btn.textContent = `${user.name.split(" ")[0]} · Sign Out`;
    btn.onclick = () => {
      Auth.signOut();
      updateAuthButton();
      Portfolio.render();
      Watchlist.renderTable();
      showToast("Signed out.");
    };
  } else {
    btn.textContent = "Sign In";
    btn.onclick = () => openAuth("login");
  }
}
document.getElementById("authBtn").addEventListener("click", () => openAuth("login"));

document.getElementById("signupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const errorEl = document.getElementById("signupError");
  if (!name || !email || password.length < 4) {
    errorEl.textContent = "Fill every field — password needs 4+ characters.";
    errorEl.hidden = false;
    return;
  }
  Auth.signUp(name, email, password);
  closeAuth();
  updateAuthButton();
  Portfolio.render();
  Watchlist.renderTable();
  showToast(`Welcome to StockPulse, ${name}!`);
});

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const errorEl = document.getElementById("loginError");
  const user = Auth.signIn(email, password);
  if (!user) {
    errorEl.textContent = "No match found. Check your details or create an account.";
    errorEl.hidden = false;
    return;
  }
  closeAuth();
  updateAuthButton();
  Portfolio.render();
  Watchlist.renderTable();
  showToast(`Welcome back, ${user.name}!`);
});

/* ---------- Init ---------- */
(function init() {
  const savedTheme = localStorage.getItem("stockpulse_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  document.getElementById("themeIcon").textContent = savedTheme === "dark" ? "☾" : "☀";
  document.getElementById("themeLabel").textContent = savedTheme === "dark" ? "Dark Mode" : "Light Mode";

  TV.tickerTape();
  TV.marketOverview();
  TV.hotlists();
  TV.heatmap();

  renderMarketStatus();
  setInterval(renderMarketStatus, 30000);

  updateAuthButton();
  Portfolio.init();
  Watchlist.init();
  AI.init();

  renderSymbolPicker();
  updateStockHeader(currentTicker);
})();
