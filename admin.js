async function loadAnalytics(){
  const res = await fetch("/api/analytics");
  const data = await res.json();

  const cards = [
    ["岗位调研", data.jobCount],
    ["工作拆解", data.workCount],
    ["流程问题", data.processCount],
    ["系统替代", data.systemCount],
    ["高替代高问题岗位", data.highRiskJob],
    ["高优先级自动化", data.highAutomation],
    ["严重流程问题", data.highProcessIssue]
  ];

  document.getElementById("summary").innerHTML = cards.map(c=>`
    <div class="card"><div class="num">${c[1]}</div><div class="label">${c[0]}</div></div>
  `).join("");
}

async function loadTable(){
  const table = document.getElementById("table").value;
  const department = document.getElementById("department").value || "";
  const keyword = document.getElementById("keyword").value || "";
  const res = await fetch(`/api/${table}?department=${encodeURIComponent(department)}&keyword=${encodeURIComponent(keyword)}`);
  const rows = await res.json();
  const el = document.getElementById("dataTable");

  if(!rows.length){
    el.innerHTML = "<tr><td>暂无数据</td></tr>";
    return;
  }

  const keys = Object.keys(rows[0]);
  el.innerHTML = `
    <thead><tr>${keys.map(k=>`<th>${k}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${keys.map(k=>`<td>${r[k] ?? ""}</td>`).join("")}</tr>`).join("")}</tbody>
  `;
}

loadAnalytics();
loadTable();
