const Watchlist = (() => {
  let activeListId = null;
  const alertedKeys = new Set();

  function storageKey() {
    const user = Auth.currentUser();
    return "stockpulse_watchlists_" + (user ? user.email : "guest");
  }

  function getLists() {
    try {
      const lists = JSON.parse(localStorage.getItem(storageKey()));
      if (lists && lists.length) return lists;
    } catch (e) { /* fall through */ }
    const defaults = [{ id: "default", name: "My Watchlist", items: [
      { ticker: "AAPL", alert: null }, { ticker: "TSLA", alert: null }, { ticker: "NVDA", alert: null },
    ] }];
    saveLists(defaults);
    return defaults;
  }

  function saveLists(lists) {
    localStorage.setItem(storageKey(), JSON.stringify(lists));
  }

  function addList(name) {
    const lists = getLists();
    const id = "wl_" + Date.now();
    lists.push({ id, name, items: [] });
    saveLists(lists);
    activeListId = id;
    renderTabs();
    renderTable();
  }

  function currentList() {
    const lists = getLists();
    if (!activeListId) activeListId = lists[0].id;
    return lists.find((l) => l.id === activeListId) || lists[0];
  }

  function addItem(ticker, alert) {
    const lists = getLists();
    const list = lists.find((l) => l.id === currentList().id);
    if (list.items.some((i) => i.ticker === ticker)) {
      showToast(`${ticker} is already on “${list.name}”`);
      return;
    }
    list.items.push({ ticker, alert: alert ? +alert : null });
    saveLists(lists);
    renderTable();
  }

  function removeItem(ticker) {
    const lists = getLists();
    const list = lists.find((l) => l.id === currentList().id);
    list.items = list.items.filter((i) => i.ticker !== ticker);
    saveLists(lists);
    renderTable();
  }

  function populateTickerSelect() {
    const select = document.getElementById("watchTicker");
    if (!select) return;
    select.innerHTML = UNIVERSE.map((u) => `<option value="${u.ticker}">${u.ticker} — ${u.name}</option>`).join("");
  }

  function renderTabs() {
    const wrap = document.getElementById("watchlistTabs");
    if (!wrap) return;
    const lists = getLists();
    if (!activeListId) activeListId = lists[0].id;
    wrap.innerHTML = "";
    lists.forEach((l) => {
      const btn = document.createElement("button");
      btn.className = "wl-tab" + (l.id === activeListId ? " active" : "");
      btn.textContent = l.name;
      btn.addEventListener("click", () => {
        activeListId = l.id;
        renderTabs();
        renderTable();
      });
      wrap.appendChild(btn);
    });
  }

  function renderTable() {
    const body = document.getElementById("watchlistBody");
    const empty = document.getElementById("watchlistEmpty");
    if (!body) return;
    const list = currentList();
    body.innerHTML = "";
    empty.hidden = list.items.length !== 0;

    list.items.forEach((item) => {
      const live = PriceEngine.get(item.ticker);
      if (!live) return;
      const change = PriceEngine.changePct(item.ticker);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><button class="star-btn">★</button></td>
        <td class="company-cell">${item.ticker}<br><span style="color:var(--text-muted);font-size:0.72rem;font-family:Inter,sans-serif;">${live.name}</span></td>
        <td>$${live.price.toFixed(2)}</td>
        <td style="color:${change >= 0 ? "var(--up)" : "var(--down)"}">${change >= 0 ? "+" : ""}${change.toFixed(2)}%</td>
        <td>${item.alert ? "$" + item.alert.toFixed(2) : "—"}</td>
        <td><button class="remove-btn" data-ticker="${item.ticker}">×</button></td>
      `;
      row.querySelector(".remove-btn").addEventListener("click", () => removeItem(item.ticker));
      body.appendChild(row);
    });

    renderSummary();
  }

  function renderSummary() {
    const el = document.getElementById("watchlistSummary");
    if (!el) return;
    const list = currentList();
    if (list.items.length === 0) {
      el.textContent = "Add tickers to this watchlist to see a daily summary.";
      return;
    }
    const rows = list.items.map((i) => ({ ticker: i.ticker, change: PriceEngine.changePct(i.ticker) }));
    const gainers = rows.filter((r) => r.change > 0).sort((a, b) => b.change - a.change);
    const losers = rows.filter((r) => r.change < 0).sort((a, b) => a.change - b.change);
    const avg = rows.reduce((s, r) => s + r.change, 0) / rows.length;

    let text = `“${list.name}” is averaging ${avg >= 0 ? "+" : ""}${avg.toFixed(2)}% today across ${rows.length} tickers. `;
    if (gainers[0]) text += `Top gainer: ${gainers[0].ticker} (${gainers[0].change >= 0 ? "+" : ""}${gainers[0].change.toFixed(2)}%). `;
    if (losers[0]) text += `Top laggard: ${losers[0].ticker} (${losers[0].change.toFixed(2)}%).`;
    el.textContent = text;
  }

  function checkAlerts() {
    getLists().forEach((list) => {
      list.items.forEach((item) => {
        if (item.alert == null) return;
        const live = PriceEngine.get(item.ticker);
        if (!live) return;
        const key = list.id + "_" + item.ticker;
        const hit = (item.alert >= 0 && live.price >= item.alert) || (item.alert < 0);
        if (live.price >= item.alert && !alertedKeys.has(key)) {
          alertedKeys.add(key);
          showToast(`⚡ Alert: ${item.ticker} reached $${live.price.toFixed(2)} (target $${item.alert.toFixed(2)})`);
        }
      });
    });
  }

  function init() {
    populateTickerSelect();
    renderTabs();
    renderTable();

    document.getElementById("newWatchlistForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("newWatchlistName");
      if (!input.value.trim()) return;
      addList(input.value.trim());
      input.value = "";
    });

    document.getElementById("addWatchItemForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const ticker = document.getElementById("watchTicker").value;
      const alert = document.getElementById("alertPrice").value;
      addItem(ticker, alert);
      document.getElementById("alertPrice").value = "";
      showToast(`${ticker} added to “${currentList().name}”`);
    });

    PriceEngine.subscribe(() => {
      renderTable();
      checkAlerts();
    });
  }

  return { init, renderTable, populateTickerSelect };
})();
