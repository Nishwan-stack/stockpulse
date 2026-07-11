const Portfolio = (() => {
  let allocationChart, performanceChart;

  function storageKey() {
    const user = Auth.currentUser();
    return "stockpulse_portfolio_" + (user ? user.email : "guest");
  }

  function getHoldings() {
    try { return JSON.parse(localStorage.getItem(storageKey())) || []; } catch (e) { return []; }
  }

  function saveHoldings(list) {
    localStorage.setItem(storageKey(), JSON.stringify(list));
  }

  function addHolding(ticker, shares, cost) {
    const list = getHoldings();
    list.push({ id: Date.now(), ticker, shares: +shares, cost: +cost });
    saveHoldings(list);
    render();
  }

  function removeHolding(id) {
    saveHoldings(getHoldings().filter((h) => h.id !== id));
    render();
  }

  function populateTickerSelect() {
    const select = document.getElementById("holdingTicker");
    if (!select) return;
    select.innerHTML = UNIVERSE.map((u) => `<option value="${u.ticker}">${u.ticker} — ${u.name}</option>`).join("");
  }

  function fmtUSD(n) {
    return "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function render() {
    const holdings = getHoldings();
    const body = document.getElementById("holdingsBody");
    const empty = document.getElementById("holdingsEmpty");
    if (!body) return;

    body.innerHTML = "";
    empty.hidden = holdings.length !== 0;

    let totalValue = 0, totalCost = 0;

    holdings.forEach((h) => {
      const live = PriceEngine.get(h.ticker);
      const price = live ? live.price : h.cost;
      const marketValue = price * h.shares;
      const costBasis = h.cost * h.shares;
      const pnl = marketValue - costBasis;
      totalValue += marketValue;
      totalCost += costBasis;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="company-cell">${h.ticker}</td>
        <td>${h.shares}</td>
        <td>${fmtUSD(h.cost)}</td>
        <td>${fmtUSD(price)}</td>
        <td>${fmtUSD(marketValue)}</td>
        <td style="color:${pnl >= 0 ? "var(--up)" : "var(--down)"}">${pnl >= 0 ? "+" : ""}${fmtUSD(pnl)}</td>
        <td><button class="remove-btn" data-id="${h.id}" aria-label="Remove">×</button></td>
      `;
      row.querySelector(".remove-btn").addEventListener("click", () => removeHolding(h.id));
      body.appendChild(row);
    });

    const totalPnl = totalValue - totalCost;
    const returnPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

    document.getElementById("pfValue").textContent = fmtUSD(totalValue);
    document.getElementById("pfCost").textContent = fmtUSD(totalCost);
    const pnlEl = document.getElementById("pfPnl");
    pnlEl.textContent = (totalPnl >= 0 ? "+" : "") + fmtUSD(totalPnl);
    pnlEl.style.color = totalPnl >= 0 ? "var(--up)" : "var(--down)";
    const retEl = document.getElementById("pfReturn");
    retEl.textContent = (returnPct >= 0 ? "+" : "") + returnPct.toFixed(2) + "%";
    retEl.style.color = returnPct >= 0 ? "var(--up)" : "var(--down)";

    renderAllocationChart(holdings);
    renderPerformanceChart(holdings);
  }

  function renderAllocationChart(holdings) {
    const canvas = document.getElementById("allocationChart");
    if (!canvas) return;
    const labels = holdings.map((h) => h.ticker);
    const data = holdings.map((h) => {
      const live = PriceEngine.get(h.ticker);
      return (live ? live.price : h.cost) * h.shares;
    });
    const palette = ["#3ddc97", "#5b8def", "#f0a202", "#f0546b", "#a06cd5", "#20b2aa", "#e8c547", "#7cb9e8"];

    if (allocationChart) allocationChart.destroy();
    if (holdings.length === 0) return;

    allocationChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels,
        datasets: [{ data, backgroundColor: palette, borderWidth: 0 }],
      },
      options: {
        plugins: { legend: { position: "bottom", labels: { color: getComputedStyle(document.body).getPropertyValue("--text") } } },
        cutout: "62%",
      },
    });
  }

  function renderPerformanceChart(holdings) {
    const canvas = document.getElementById("performanceChart");
    if (!canvas) return;
    if (performanceChart) performanceChart.destroy();
    if (holdings.length === 0) return;

    const days = 30;
    const values = new Array(days).fill(0);
    holdings.forEach((h) => {
      const live = PriceEngine.get(h.ticker);
      if (!live) return;
      const hist = live.history.slice(-days);
      hist.forEach((point, i) => {
        values[i] = (values[i] || 0) + point.price * h.shares;
      });
    });

    performanceChart = new Chart(canvas, {
      type: "line",
      data: {
        labels: values.map((_, i) => `D-${days - i}`),
        datasets: [{
          data: values,
          borderColor: "#3ddc97",
          backgroundColor: "rgba(61,220,151,0.12)",
          fill: true,
          tension: 0.35,
          pointRadius: 0,
          borderWidth: 2,
        }],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { display: false },
          y: { ticks: { color: getComputedStyle(document.body).getPropertyValue("--text-muted") }, grid: { color: "rgba(128,128,128,0.1)" } },
        },
      },
    });
  }

  function init() {
    populateTickerSelect();
    document.getElementById("addHoldingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const ticker = document.getElementById("holdingTicker").value;
      const shares = document.getElementById("holdingShares").value;
      const cost = document.getElementById("holdingCost").value;
      addHolding(ticker, shares, cost);
      e.target.reset();
      showToast(`Added ${shares} shares of ${ticker}`);
    });
    PriceEngine.subscribe(() => render());
    render();
  }

  return { init, render, getHoldings };
})();
