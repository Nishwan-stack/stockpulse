// Thin wrappers around TradingView's free embeddable widgets.
// These provide genuinely live market data (indices, charts, heatmap, news, calendar)
// with no API key and no backend — ideal for a static, zero-config deployment.

function tvTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function tvSymbol(ticker) {
  const s = UNIVERSE.find((u) => u.ticker === ticker);
  return s ? `${s.exchange}:${s.ticker}` : `NASDAQ:${ticker}`;
}

function mountWidget(containerId, scriptSrc, config) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  const inner = document.createElement("div");
  inner.className = "tradingview-widget-container__widget";
  container.appendChild(inner);
  const script = document.createElement("script");
  script.type = "text/javascript";
  script.src = scriptSrc;
  script.async = true;
  script.text = JSON.stringify(config);
  container.appendChild(script);
}

const TV = {
  tickerTape() {
    mountWidget("tickerTapeWidget", "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js", {
      symbols: [
        { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
        { proName: "NASDAQ:IXIC", title: "Nasdaq" },
        { proName: "DJ:DJI", title: "Dow Jones" },
        { proName: "NSE:NIFTY", title: "Nifty 50" },
        { proName: "BSE:SENSEX", title: "Sensex" },
        { proName: "NASDAQ:AAPL", title: "Apple" },
        { proName: "NASDAQ:TSLA", title: "Tesla" },
        { proName: "NASDAQ:NVDA", title: "Nvidia" },
      ],
      showSymbolLogo: true,
      colorTheme: tvTheme(),
      isTransparent: true,
      displayMode: "adaptive",
      locale: "en",
    });
  },

  marketOverview() {
    mountWidget("marketOverviewWidget", "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js", {
      colorTheme: tvTheme(),
      dateRange: "12M",
      showChart: true,
      locale: "en",
      largeChartUrl: "",
      isTransparent: true,
      showSymbolLogo: true,
      showFloatingTooltip: false,
      width: "100%",
      height: "420",
      plotLineColorGrowing: "rgba(61, 220, 151, 1)",
      plotLineColorFalling: "rgba(240, 84, 107, 1)",
      tabs: [
        {
          title: "Indices",
          symbols: [
            { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
            { s: "NASDAQ:IXIC", d: "Nasdaq Composite" },
            { s: "DJ:DJI", d: "Dow Jones" },
            { s: "NSE:NIFTY", d: "Nifty 50" },
            { s: "BSE:SENSEX", d: "Sensex" },
          ],
        },
      ],
    });
  },

  hotlists() {
    mountWidget("hotlistsWidget", "https://s3.tradingview.com/external-embedding/embed-widget-hotlists.js", {
      colorTheme: tvTheme(),
      dateRange: "12M",
      exchange: "US",
      showChart: false,
      locale: "en",
      isTransparent: true,
      width: "100%",
      height: "420",
    });
  },

  heatmap() {
    mountWidget("heatmapWidget", "https://s3.tradingview.com/external-embedding/embed-widget-stock-heatmap.js", {
      exchanges: [],
      dataSource: "SPX500",
      grouping: "sector",
      blockSize: "market_cap_basic",
      blockColor: "change",
      locale: "en",
      symbolUrl: "",
      colorTheme: tvTheme(),
      hasTopBar: false,
      isDataSetEnabled: false,
      isZoomEnabled: true,
      isMonoSize: false,
      width: "100%",
      height: "420",
    });
  },

  advancedChart(ticker) {
    mountWidget("advancedChartWidget", "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js", {
      autosize: true,
      symbol: tvSymbol(ticker),
      interval: "D",
      timezone: "Etc/UTC",
      theme: tvTheme(),
      style: "1",
      locale: "en",
      withdateranges: true,
      allow_symbol_change: true,
      studies: ["STD;SMA", "STD;RSI", "Volume@tv-basicstudies"],
      support_host: "https://www.tradingview.com",
    });
  },

  symbolInfo(ticker) {
    mountWidget("symbolInfoWidget", "https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js", {
      symbol: tvSymbol(ticker),
      width: "100%",
      locale: "en",
      colorTheme: tvTheme(),
      isTransparent: true,
    });
  },

  technicalAnalysis(ticker) {
    mountWidget("techAnalysisWidget", "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js", {
      interval: "1D",
      width: "100%",
      isTransparent: true,
      height: "420",
      symbol: tvSymbol(ticker),
      showIntervalTabs: true,
      locale: "en",
      colorTheme: tvTheme(),
    });
  },

  companyProfile(ticker) {
    mountWidget("companyProfileWidget", "https://s3.tradingview.com/external-embedding/embed-widget-symbol-profile.js", {
      width: "100%",
      height: "420",
      isTransparent: true,
      colorTheme: tvTheme(),
      symbol: tvSymbol(ticker),
      locale: "en",
    });
  },

  fundamentals(ticker) {
    mountWidget("fundamentalsWidget", "https://s3.tradingview.com/external-embedding/embed-widget-financials.js", {
      isTransparent: true,
      largeChartUrl: "",
      displayMode: "adaptive",
      width: "100%",
      height: "420",
      colorTheme: tvTheme(),
      symbol: tvSymbol(ticker),
      locale: "en",
    });
  },

  symbolNews(ticker) {
    mountWidget("symbolNewsWidget", "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js", {
      feedMode: "symbol",
      symbol: tvSymbol(ticker),
      colorTheme: tvTheme(),
      isTransparent: true,
      displayMode: "regular",
      width: "100%",
      height: "420",
      locale: "en",
    });
  },

  newsTimeline() {
    mountWidget("newsTimelineWidget", "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js", {
      feedMode: "market",
      market: "stock",
      colorTheme: tvTheme(),
      isTransparent: true,
      displayMode: "regular",
      width: "100%",
      height: "600",
      locale: "en",
    });
  },

  econCalendar() {
    mountWidget("econCalendarWidget", "https://s3.tradingview.com/external-embedding/embed-widget-events.js", {
      colorTheme: tvTheme(),
      isTransparent: true,
      width: "100%",
      height: "600",
      locale: "en",
      importanceFilter: "-1,0,1",
      countryFilter: "us,gb,in,jp,eu",
    });
  },

  reloadAllForTheme() {
    // Re-mount whichever widgets are currently in the DOM so theme changes apply.
    if (document.getElementById("tickerTapeWidget")) this.tickerTape();
    const activeView = document.querySelector(".view.active");
    if (!activeView) return;
    if (activeView.id === "view-dashboard") {
      this.marketOverview();
      this.hotlists();
      this.heatmap();
    }
    if (activeView.id === "view-stocks") {
      const ticker = document.getElementById("stockTicker").textContent;
      this.advancedChart(ticker);
      this.symbolInfo(ticker);
      this.technicalAnalysis(ticker);
      this.companyProfile(ticker);
      this.fundamentals(ticker);
      this.symbolNews(ticker);
    }
    if (activeView.id === "view-news") {
      this.newsTimeline();
      this.econCalendar();
    }
  },
};
