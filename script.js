const typingTarget = document.getElementById("typing-text");
const sentence = "Hey I'm Sravya.";
let typingIndex = 0;

function typeIntro() {
  if (!typingTarget) return;
  if (typingIndex < sentence.length) {
    typingTarget.textContent += sentence.charAt(typingIndex);
    typingIndex += 1;
    setTimeout(typeIntro, 95);
  }
}

const talkModal = document.getElementById("talk-modal");
const openModalBtn = document.getElementById("open-talk-modal");
const openModalContactBtn = document.getElementById("open-talk-modal-contact");
const closeModalBtn = document.getElementById("close-talk-modal");
const copyEmailBtn = document.getElementById("copy-email");
const emailText = document.getElementById("email-text");

function openModal() {
  if (!talkModal) return;
  talkModal.classList.add("open");
  talkModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  if (!talkModal) return;
  talkModal.classList.remove("open");
  talkModal.setAttribute("aria-hidden", "true");
}

function initAccordionGroups() {
  const groups = document.querySelectorAll("[data-accordion-group]");
  if (!groups.length) return;

  groups.forEach((group) => {
    const items = Array.from(group.querySelectorAll(".timeline-item"));
    items.forEach((item) => {
      const button = item.querySelector(".timeline-toggle");
      const content = item.querySelector(".timeline-content");
      const icon = item.querySelector(".timeline-icon");
      if (!button || !content || !icon) return;

      button.addEventListener("click", () => {
        const willOpen = button.getAttribute("aria-expanded") !== "true";

        items.forEach((otherItem) => {
          const otherButton = otherItem.querySelector(".timeline-toggle");
          const otherContent = otherItem.querySelector(".timeline-content");
          const otherIcon = otherItem.querySelector(".timeline-icon");
          if (!otherButton || !otherContent || !otherIcon) return;

          const isCurrent = otherItem === item;
          const open = isCurrent ? willOpen : false;
          otherButton.setAttribute("aria-expanded", open ? "true" : "false");
          otherIcon.textContent = open ? "-" : "+";
          otherItem.classList.toggle("is-open", open);
          otherContent.hidden = !open;
        });
      });
    });
  });
}

if (openModalBtn) {
  openModalBtn.addEventListener("click", openModal);
}

if (openModalContactBtn) {
  openModalContactBtn.addEventListener("click", (event) => {
    event.preventDefault();
    openModal();
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener("click", closeModal);
}

if (talkModal) {
  talkModal.addEventListener("click", (event) => {
    if (event.target === talkModal) closeModal();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
});

if (copyEmailBtn && emailText) {
  copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(emailText.textContent.trim());
      copyEmailBtn.textContent = "Copied!";
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy Email";
      }, 1200);
    } catch {
      copyEmailBtn.textContent = "Copy failed";
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy Email";
      }, 1200);
    }
  });
}

const yearTarget = document.getElementById("year");
if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

function buildBridgeGapStory() {
  if (!document.body.classList.contains("bridge-gap-story")) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  loadBridgeRows().then((rows) => {
    if (!rows.length) return;
    initTimeSimulation(rows, prefersReduced);
    drawAloneTimeChart(rows, prefersReduced);
  });
  drawMentalHealthGrowthChart(prefersReduced);
}

function clearChildren(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

function parseBridgeCsv(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const [headerLine, ...dataLines] = lines;
  const headers = headerLine.split(",");
  const idx = {
    entity: headers.indexOf("Entity"),
    year: headers.indexOf("Year"),
    alone: headers.indexOf("Alone"),
    withFriends: headers.indexOf("With friends"),
    withChildren: headers.indexOf("With children"),
    withFamily: headers.indexOf("With family"),
    withPartner: headers.indexOf("With partner"),
    withCoworkers: headers.indexOf("With coworkers"),
  };

  return dataLines
    .map((line) => line.split(","))
    .filter((cols) => cols[idx.entity] === "All people")
    .map((cols) => ({
      age: Number(cols[idx.year]),
      alone: Number(cols[idx.alone]),
      withFriends: Number(cols[idx.withFriends]),
      withChildren: Number(cols[idx.withChildren]),
      withFamily: Number(cols[idx.withFamily]),
      withPartner: Number(cols[idx.withPartner]),
      withCoworkers: Number(cols[idx.withCoworkers]),
    }))
    .filter((row) => Number.isFinite(row.age) && Number.isFinite(row.alone))
    .sort((a, b) => a.age - b.age);
}

function loadBridgeRows() {
  const paths = [
    "../Data/time-spent-with-relationships-by-age-us.csv",
    "./Data/time-spent-with-relationships-by-age-us.csv",
    "/Data/time-spent-with-relationships-by-age-us.csv",
  ];

  const tryFetch = (idx) => {
    if (idx >= paths.length) {
      return Promise.resolve(getBridgeFallbackRows());
    }

    return fetch(paths[idx])
      .then((response) => {
        if (!response.ok) throw new Error("csv-not-found");
        return response.text();
      })
      .then((csvText) => {
        const parsed = parseBridgeCsv(csvText);
        if (!parsed.length) throw new Error("csv-empty");
        return parsed;
      })
      .catch(() => tryFetch(idx + 1));
  };

  return tryFetch(0);
}

function getBridgeFallbackRows() {
  const aloneByAge = {
    15: 3.63,
    20: 5.03,
    25: 5.07,
    30: 4.67,
    35: 4.69,
    40: 5.07,
    45: 5.43,
    50: 6.42,
    55: 6.68,
    60: 7.17,
    65: 7.62,
    70: 7.62,
    75: 7.75,
    80: 7.96,
  };

  return Object.keys(aloneByAge).map((ageStr) => {
    const age = Number(ageStr);
    const alone = aloneByAge[age];
    return {
      age,
      alone,
      withFriends: 0.8,
      withChildren: 0.9,
      withFamily: 1.0,
      withPartner: 3.6,
      withCoworkers: age < 65 ? 2.4 : 0.5,
    };
  });
}

function initTimeSimulation(rows, prefersReduced) {
  const ageTarget = document.getElementById("bridge-live-age");
  const aloneTarget = document.getElementById("bridge-live-alone");
  const barsTarget = document.getElementById("bridge-live-bars");
  if (!ageTarget || !aloneTarget || !barsTarget) return;

  let rowIndex = 0;
  const renderRow = () => {
    const row = rows[rowIndex];
    const categories = [
      { label: "Alone", value: row.alone },
      { label: "With family", value: row.withFamily },
      { label: "With partner", value: row.withPartner },
      { label: "With friends", value: row.withFriends },
      { label: "With children", value: row.withChildren },
      { label: "With coworkers", value: row.withCoworkers },
    ];
    const known = categories.reduce((sum, cat) => sum + cat.value, 0);
    categories.push({ label: "Other", value: Math.max(0, 24 - known) });

    ageTarget.textContent = `${row.age}`;
    aloneTarget.textContent = `${row.alone.toFixed(2)}h/day`;

    barsTarget.innerHTML = "";
    categories.forEach((cat) => {
      const percent = Math.max(0, Math.min(100, (cat.value / 24) * 100));
      const rowEl = document.createElement("div");
      rowEl.className = "bridge-live-row";
      rowEl.innerHTML = `
        <span>${cat.label}</span>
        <div class="bridge-live-track"><div class="bridge-live-fill" style="width:${percent}%;"></div></div>
        <strong>${cat.value.toFixed(1)}h</strong>
      `;
      barsTarget.appendChild(rowEl);
    });
  };

  renderRow();
  if (!prefersReduced) {
    setInterval(() => {
      rowIndex = (rowIndex + 1) % rows.length;
      renderRow();
    }, 1400);
  }
}

function drawAloneTimeChart(rows, prefersReduced) {
  const svg = document.getElementById("alone-time-chart");
  if (!svg) return;

  const grid = svg.querySelector(".chart-grid");
  const axes = svg.querySelector(".chart-axes");
  const labels = svg.querySelector(".chart-labels");
  const pointsWrap = svg.querySelector(".chart-points");
  const line = svg.querySelector(".chart-line");
  if (!grid || !axes || !labels || !pointsWrap || !line) return;

  clearChildren(grid);
  clearChildren(axes);
  clearChildren(labels);
  clearChildren(pointsWrap);

  const data = rows.map((row) => ({ age: row.age, hours: row.alone }));
  if (!data.length) return;

  const width = 900;
  const height = 420;
  const margin = { top: 28, right: 26, bottom: 58, left: 72 };
  const chartW = width - margin.left - margin.right;
  const chartH = height - margin.top - margin.bottom;
  const minY = 0;
  const maxY = Math.ceil(Math.max(...data.map((d) => d.hours)));
  const minAge = Math.min(...data.map((d) => d.age));
  const maxAge = Math.max(...data.map((d) => d.age));

  const x = (age) => margin.left + ((age - minAge) / (maxAge - minAge)) * chartW;
  const y = (value) => margin.top + ((maxY - value) / (maxY - minY)) * chartH;

  const chartTitle = document.createElementNS("http://www.w3.org/2000/svg", "text");
  chartTitle.setAttribute("x", width / 2);
  chartTitle.setAttribute("y", 20);
  chartTitle.setAttribute("text-anchor", "middle");
  chartTitle.setAttribute("class", "chart-title");
  chartTitle.textContent = "Time Spent Alone by Age (Hours per Day)";
  labels.appendChild(chartTitle);

  for (let i = 0; i <= 5; i += 1) {
    const gy = margin.top + (i / 5) * chartH;
    const hLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    hLine.setAttribute("x1", margin.left);
    hLine.setAttribute("x2", width - margin.right);
    hLine.setAttribute("y1", gy);
    hLine.setAttribute("y2", gy);
    grid.appendChild(hLine);
  }

  const axisX = document.createElementNS("http://www.w3.org/2000/svg", "line");
  axisX.setAttribute("x1", margin.left);
  axisX.setAttribute("x2", width - margin.right);
  axisX.setAttribute("y1", height - margin.bottom);
  axisX.setAttribute("y2", height - margin.bottom);
  axes.appendChild(axisX);

  const axisY = document.createElementNS("http://www.w3.org/2000/svg", "line");
  axisY.setAttribute("x1", margin.left);
  axisY.setAttribute("x2", margin.left);
  axisY.setAttribute("y1", margin.top);
  axisY.setAttribute("y2", height - margin.bottom);
  axes.appendChild(axisY);

  const tickAges = [20, 30, 40, 50, 60, 70, 80];
  for (let i = 0; i < tickAges.length; i += 1) {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", x(tickAges[i]));
    t.setAttribute("y", height - margin.bottom + 24);
    t.setAttribute("text-anchor", "middle");
    t.textContent = `${tickAges[i]}`;
    labels.appendChild(t);
  }

  for (let i = 0; i <= 5; i += 1) {
    const val = maxY - (i / 5) * (maxY - minY);
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", margin.left - 12);
    t.setAttribute("y", margin.top + (i / 5) * chartH + 4);
    t.setAttribute("text-anchor", "end");
    t.textContent = `${val.toFixed(0)}h`;
    labels.appendChild(t);
  }

  const xAxisLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  xAxisLabel.setAttribute("x", margin.left + chartW / 2);
  xAxisLabel.setAttribute("y", height - 14);
  xAxisLabel.setAttribute("text-anchor", "middle");
  xAxisLabel.setAttribute("class", "axis-title");
  xAxisLabel.textContent = "Age";
  labels.appendChild(xAxisLabel);

  const yAxisLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  yAxisLabel.setAttribute("x", 20);
  yAxisLabel.setAttribute("y", margin.top + chartH / 2);
  yAxisLabel.setAttribute("text-anchor", "middle");
  yAxisLabel.setAttribute("class", "axis-title");
  yAxisLabel.setAttribute("transform", `rotate(-90 20 ${margin.top + chartH / 2})`);
  yAxisLabel.textContent = "Hours per day spent alone";
  labels.appendChild(yAxisLabel);

  const d = data
    .map((item, i) => `${i === 0 ? "M" : "L"} ${x(item.age).toFixed(2)} ${y(item.hours).toFixed(2)}`)
    .join(" ");
  line.setAttribute("d", d);

  data.forEach((item, i) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("class", "chart-point");
    c.setAttribute("cx", x(item.age));
    c.setAttribute("cy", y(item.hours));
    c.setAttribute("r", item.age % 5 === 0 ? "0" : "0");
    c.dataset.age = `${item.age}`;
    c.dataset.hours = item.hours.toFixed(2);
    pointsWrap.appendChild(c);
  });

  const chartCard = svg.closest(".bridge-gap-chart-card");
  let tooltip = chartCard ? chartCard.querySelector(".chart-tooltip") : null;
  if (!tooltip && chartCard) {
    tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip";
    chartCard.appendChild(tooltip);
  }
  const allPoints = pointsWrap.querySelectorAll(".chart-point");
  allPoints.forEach((pt) => {
    pt.addEventListener("mouseenter", () => {
      if (!tooltip) return;
      tooltip.style.opacity = "1";
      tooltip.textContent = `Age ${pt.dataset.age}: ${pt.dataset.hours} hours/day`;
    });
    pt.addEventListener("mousemove", (event) => {
      if (!tooltip || !chartCard) return;
      const rect = chartCard.getBoundingClientRect();
      const left = event.clientX - rect.left + 12;
      const top = event.clientY - rect.top - 10;
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    });
    pt.addEventListener("mouseleave", () => {
      if (!tooltip) return;
      tooltip.style.opacity = "0";
    });
  });

  if (!prefersReduced) {
    const total = line.getTotalLength();
    line.style.strokeDasharray = `${total}`;
    line.style.strokeDashoffset = `${total}`;
    requestAnimationFrame(() => {
      line.style.transition = "stroke-dashoffset 1400ms ease";
      line.style.strokeDashoffset = "0";
    });

    pointsWrap.querySelectorAll(".chart-point").forEach((pt, i) => {
      setTimeout(() => {
        pt.setAttribute("r", Number(data[i].age) % 5 === 0 ? "4" : "2.2");
      }, 180 + i * 26);
    });
  } else {
    pointsWrap.querySelectorAll(".chart-point").forEach((pt, i) => {
      pt.setAttribute("r", Number(data[i].age) % 5 === 0 ? "4" : "2.2");
    });
  }
}

function drawMentalHealthGrowthChart(prefersReduced) {
  const svg = document.getElementById("mental-health-chart");
  if (!svg) return;

  const grid = svg.querySelector(".chart-grid");
  const axes = svg.querySelector(".chart-axes");
  const labels = svg.querySelector(".chart-labels");
  const pointsWrap = svg.querySelector(".chart-points");
  const legend = svg.querySelector(".chart-legend");
  if (!grid || !axes || !labels || !pointsWrap || !legend) return;

  clearChildren(grid);
  clearChildren(axes);
  clearChildren(labels);
  clearChildren(pointsWrap);
  clearChildren(legend);

  const data = [
    { year: 2017, trauma: 106316, anxiety: 152297 },
    { year: 2018, trauma: 114758, anxiety: 179233 },
    { year: 2019, trauma: 122260, anxiety: 191540 },
    { year: 2020, trauma: 138585, anxiety: 209923 },
    { year: 2021, trauma: 140683, anxiety: 218644 },
    { year: 2022, trauma: 155379, anxiety: 242874 },
  ];

  const width = 900;
  const height = 460;
  const margin = { top: 44, right: 30, bottom: 68, left: 96 };
  const chartW = width - margin.left - margin.right;
  const chartH = height - margin.top - margin.bottom;
  const maxValue = Math.ceil(Math.max(...data.flatMap((d) => [d.trauma, d.anxiety])) / 10000) * 10000;

  const band = chartW / data.length;
  const xCenterByIndex = (idx) => margin.left + (idx + 0.5) * band;
  const y = (value) => margin.top + ((maxValue - value) / maxValue) * chartH;

  for (let i = 0; i <= 5; i += 1) {
    const gy = margin.top + (i / 5) * chartH;
    const hLine = document.createElementNS("http://www.w3.org/2000/svg", "line");
    hLine.setAttribute("x1", margin.left);
    hLine.setAttribute("x2", width - margin.right);
    hLine.setAttribute("y1", gy);
    hLine.setAttribute("y2", gy);
    grid.appendChild(hLine);
  }

  const axisX = document.createElementNS("http://www.w3.org/2000/svg", "line");
  axisX.setAttribute("x1", margin.left);
  axisX.setAttribute("x2", width - margin.right);
  axisX.setAttribute("y1", height - margin.bottom);
  axisX.setAttribute("y2", height - margin.bottom);
  axes.appendChild(axisX);

  const axisY = document.createElementNS("http://www.w3.org/2000/svg", "line");
  axisY.setAttribute("x1", margin.left);
  axisY.setAttribute("x2", margin.left);
  axisY.setAttribute("y1", margin.top);
  axisY.setAttribute("y2", height - margin.bottom);
  axes.appendChild(axisY);

  const chartTitle = document.createElementNS("http://www.w3.org/2000/svg", "text");
  chartTitle.setAttribute("x", width / 2);
  chartTitle.setAttribute("y", 24);
  chartTitle.setAttribute("text-anchor", "middle");
  chartTitle.setAttribute("class", "chart-title");
  chartTitle.textContent = "Mental Health Diagnoses in Adults Aged 55+ (2017-2022)";
  labels.appendChild(chartTitle);

  data.forEach((item, idx) => {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", xCenterByIndex(idx));
    t.setAttribute("y", height - margin.bottom + 24);
    t.setAttribute("text-anchor", "middle");
    t.textContent = `${item.year}`;
    labels.appendChild(t);
  });

  for (let i = 0; i <= 5; i += 1) {
    const value = maxValue - (i / 5) * maxValue;
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", margin.left - 12);
    t.setAttribute("y", margin.top + (i / 5) * chartH + 4);
    t.setAttribute("text-anchor", "end");
    t.textContent = `${Math.round(value / 1000)}k`;
    labels.appendChild(t);
  }

  const xAxisLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  xAxisLabel.setAttribute("x", margin.left + chartW / 2);
  xAxisLabel.setAttribute("y", height - 14);
  xAxisLabel.setAttribute("text-anchor", "middle");
  xAxisLabel.setAttribute("class", "axis-title");
  xAxisLabel.textContent = "Year";
  labels.appendChild(xAxisLabel);

  const yAxisLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
  yAxisLabel.setAttribute("x", 24);
  yAxisLabel.setAttribute("y", margin.top + chartH / 2);
  yAxisLabel.setAttribute("text-anchor", "middle");
  yAxisLabel.setAttribute("class", "axis-title");
  yAxisLabel.setAttribute("transform", `rotate(-90 24 ${margin.top + chartH / 2})`);
  yAxisLabel.textContent = "Number of diagnoses";
  labels.appendChild(yAxisLabel);

  const groupW = Math.min(86, band * 0.82);
  const innerGap = 6;
  const barW = Math.max(14, Math.floor((groupW - innerGap) / 2));
  const baseY = y(0);

  const labelTopClamp = margin.top + 20;
  data.forEach((item, idx) => {
    const centerX = xCenterByIndex(idx);
    const startX = centerX - groupW / 2;
    const traumaX = startX;
    const anxietyX = startX + barW + innerGap;
    const traumaY = y(item.trauma);
    const anxietyY = y(item.anxiety);
    const traumaH = baseY - traumaY;
    const anxietyH = baseY - anxietyY;

    const traumaBar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    traumaBar.setAttribute("class", "chart-bar chart-bar--trauma");
    traumaBar.setAttribute("x", traumaX);
    traumaBar.setAttribute("y", prefersReduced ? `${traumaY}` : `${baseY}`);
    traumaBar.setAttribute("width", barW);
    traumaBar.setAttribute("height", prefersReduced ? `${traumaH}` : "0");
    pointsWrap.appendChild(traumaBar);

    const anxietyBar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    anxietyBar.setAttribute("class", "chart-bar chart-bar--anxiety");
    anxietyBar.setAttribute("x", anxietyX);
    anxietyBar.setAttribute("y", prefersReduced ? `${anxietyY}` : `${baseY}`);
    anxietyBar.setAttribute("width", barW);
    anxietyBar.setAttribute("height", prefersReduced ? `${anxietyH}` : "0");
    pointsWrap.appendChild(anxietyBar);

    const traumaValue = document.createElementNS("http://www.w3.org/2000/svg", "text");
    traumaValue.setAttribute("class", "chart-value chart-value--trauma");
    traumaValue.setAttribute("x", traumaX + barW / 2);
    traumaValue.setAttribute("y", Math.max(labelTopClamp, traumaY - 6));
    traumaValue.setAttribute("text-anchor", "middle");
    traumaValue.textContent = `${item.trauma.toLocaleString()}`;
    labels.appendChild(traumaValue);

    const anxietyValue = document.createElementNS("http://www.w3.org/2000/svg", "text");
    anxietyValue.setAttribute("class", "chart-value chart-value--anxiety");
    anxietyValue.setAttribute("x", anxietyX + barW / 2);
    anxietyValue.setAttribute("y", Math.max(labelTopClamp, anxietyY - 6));
    anxietyValue.setAttribute("text-anchor", "middle");
    anxietyValue.textContent = `${item.anxiety.toLocaleString()}`;
    labels.appendChild(anxietyValue);
  });

  const legendItems = [
    { label: "Trauma- and stressor-related disorders", cls: "trauma" },
    { label: "Anxiety disorders", cls: "anxiety" },
  ];
  legendItems.forEach((item, idx) => {
    const yPos = margin.top - 10 + idx * 20;
    const legendX = margin.left;
    const box = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    box.setAttribute("x", legendX);
    box.setAttribute("y", yPos - 8);
    box.setAttribute("width", "18");
    box.setAttribute("height", "12");
    box.setAttribute("class", `chart-legend-box chart-legend-box--${item.cls}`);
    legend.appendChild(box);

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", legendX + 24);
    text.setAttribute("y", yPos + 4);
    text.setAttribute("class", "chart-legend-text");
    text.textContent = item.label;
    legend.appendChild(text);
  });

  if (!prefersReduced) {
    pointsWrap.querySelectorAll(".chart-bar").forEach((bar, i) => {
      setTimeout(() => {
        const isTrauma = bar.classList.contains("chart-bar--trauma");
        const year = Number(data[Math.floor(i / 2)].year);
        const row = data.find((d) => d.year === year);
        const value = isTrauma ? row.trauma : row.anxiety;
        const h = baseY - y(value);
        bar.setAttribute("y", `${baseY - h}`);
        bar.setAttribute("height", `${h}`);
      }, 100 + i * 80);
    });
  }
}

buildBridgeGapStory();
typeIntro();
initAccordionGroups();
