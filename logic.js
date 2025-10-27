// === main simulation logic ===
function runSimulation(customers) {
  const data = [];

  // generate random numbers arrays
  const RVAT = Array.from(
    { length: customers },
    () => Math.floor(Math.random() * 1000) + 1
  );
  const RVST = Array.from(
    { length: customers },
    () => Math.floor(Math.random() * 100) + 1
  );

  let prevAT = 0;
  let prevTSE = 0;

  for (let i = 0; i < customers; i++) {
    const randAT = RVAT[i];
    const randST = RVST[i];

    const IAT = getInterArrivalTime(randAT);
    const ST = getServiceTime(randST);

    const AT = i === 0 ? IAT : prevAT + IAT;
    const TSB = i === 0 ? AT : Math.max(prevTSE, AT);
    const WT = TSB - AT;
    const TSE = TSB + ST;
    const TSS = WT + ST;
    const IOS = i === 0 ? 0 : TSB - prevTSE;

    data.push({
      customer: i + 1,
      randAT,
      IAT,
      AT,
      randST,
      ST,
      TSB,
      WT,
      TSE,
      TSS,
      IOS,
    });

    prevAT = AT;
    prevTSE = TSE;
  }

  return data;
}

// === inter-arrival time mapping ===
function getInterArrivalTime(randVal) {
  if (randVal <= 100) return 1;
  if (randVal <= 200) return 2;
  if (randVal <= 300) return 3;
  if (randVal <= 400) return 4;
  if (randVal <= 500) return 5;
  if (randVal <= 600) return 6;
  if (randVal <= 700) return 7;
  if (randVal <= 800) return 8;
  if (randVal <= 900) return 9;
  return 10;
}

// === service time mapping ===
function getServiceTime(randVal) {
  if (randVal <= 10) return 1;
  if (randVal <= 20) return 2;
  if (randVal <= 30) return 3;
  if (randVal <= 40) return 4;
  if (randVal <= 50) return 5;
  if (randVal <= 60) return 6;
  if (randVal <= 70) return 7;
  if (randVal <= 80) return 8;
  if (randVal <= 90) return 9;
  return 10;
}

// === DOM logic ===
const tbody = document.querySelector("#results tbody");
const summaryEl = document.querySelector("#summary");

let simulationData = []; // store latest simulation data

function renderTable(rows) {
  tbody.innerHTML = "";
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.customer}</td>
      <td>${r.randAT}</td>
      <td>${r.IAT}</td>
      <td>${r.AT}</td>
      <td>${r.randST}</td>
      <td>${r.ST}</td>
      <td>${r.TSB}</td>
      <td>${r.WT}</td>
      <td>${r.TSE}</td>
      <td>${r.TSS}</td>
      <td>${r.IOS}</td>
    `;
    tbody.appendChild(tr);
  });
}

function calculateSummary(data) {
  const n = data.length;
  const totalWT = data.reduce((s, r) => s + r.WT, 0);
  const totalST = data.reduce((s, r) => s + r.ST, 0);
  const totalIAT = data.reduce((s, r) => s + r.IAT, 0);
  const totalIOS = data.reduce((s, r) => s + r.IOS, 0);
  const totalTSS = data.reduce((s, r) => s + r.TSS, 0);
  const totalRunTime = data[data.length - 1].TSE;

  const custWaitCount = data.filter((r) => r.WT > 0).length;

  return {
    avgWT: (totalWT / n).toFixed(2),
    probWait: (custWaitCount / n).toFixed(2),
    probIdle: (totalIOS / totalRunTime).toFixed(2),
    avgST: (totalST / n).toFixed(2),
    avgIAT: (totalIAT / (n - 1)).toFixed(2),
    avgWTForWaiters: (totalWT / (custWaitCount || 1)).toFixed(2),
    avgTSS: (totalTSS / n).toFixed(2),
  };
}

function renderSummary(data) {
  const summary = calculateSummary(data);
  summaryEl.innerHTML = `
    <strong>Summary</strong>
    <div>1️⃣ Average Waiting Time: <b>${summary.avgWT}</b></div>
    <div>2️⃣ Probability Customer Waits: <b>${summary.probWait}</b></div>
    <div>3️⃣ Probability of Idle Time: <b>${summary.probIdle}</b></div>
    <div>4️⃣ Average Service Time: <b>${summary.avgST}</b></div>
    <div>5️⃣ Average Time Between Arrivals: <b>${summary.avgIAT}</b></div>
    <div>6️⃣ Avg Waiting Time (Those Who Wait): <b>${summary.avgWTForWaiters}</b></div>
    <div>7️⃣ Avg Time in System: <b>${summary.avgTSS}</b></div>
  `;
}

function toCSV(rows) {
  const header = [
    "Customer",
    "Rand AT",
    "IAT",
    "AT",
    "Rand ST",
    "ST",
    "TSB",
    "WT",
    "TSE",
    "TSS",
    "IOS",
  ];
  const lines = [header.join(",")];

  rows.forEach((r) => {
    lines.push(
      [
        r.customer,
        r.randAT,
        r.IAT,
        r.AT,
        r.randST,
        r.ST,
        r.TSB,
        r.WT,
        r.TSE,
        r.TSS,
        r.IOS,
      ].join(",")
    );
  });

  // Add summary section
  const s = calculateSummary(rows);
  lines.push("");
  lines.push("=== Summary ===");
  lines.push(`Average Waiting Time,${s.avgWT}`);
  lines.push(`Probability Customer Waits,${s.probWait}`);
  lines.push(`Probability of Idle Time,${s.probIdle}`);
  lines.push(`Average Service Time,${s.avgST}`);
  lines.push(`Average Time Between Arrivals,${s.avgIAT}`);
  lines.push(`Average Waiting Time (Those Who Wait),${s.avgWTForWaiters}`);
  lines.push(`Average Time in System,${s.avgTSS}`);

  return lines.join("\n");
}

// === Event Listeners ===
document.getElementById("run").addEventListener("click", () => {
  const n = Number(document.getElementById("customers").value) || 5;
  simulationData = runSimulation(n);
  renderTable(simulationData);
  renderSummary(simulationData);
});

document.getElementById("download").addEventListener("click", () => {
  if (simulationData.length === 0) {
    alert("Please run the simulation first!");
    return;
  }
  const csv = toCSV(simulationData);
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "simulation.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// Run once on load
document.getElementById("run").click();
