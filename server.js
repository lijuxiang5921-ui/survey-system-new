const express = require("express");
const path = require("path");
const fs = require("fs");
const XLSX = require("xlsx");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "survey-data.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function initData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
      jobSurveys: [],
      workItems: [],
      processIssues: [],
      systemReplacements: []
    }, null, 2));
  }
}

function readData() {
  initData();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  } catch (err) {
    return {
      jobSurveys: [],
      workItems: [],
      processIssues: [],
      systemReplacements: []
    };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function addRecord(collection, body) {
  const data = readData();
  const record = {
    id: Date.now() + "-" + Math.random().toString(16).slice(2),
    createdAt: new Date().toISOString(),
    ...body
  };
  data[collection].push(record);
  writeData(data);
  return record;
}

function filterRows(rows, req) {
  const department = (req.query.department || "").trim();
  const keyword = (req.query.keyword || "").trim();

  return rows.filter(row => {
    const depOk = !department || row.department === department;
    const text = JSON.stringify(row);
    const kwOk = !keyword || text.includes(keyword);
    return depOk && kwOk;
  }).reverse();
}

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/job-survey", (req, res) => {
  res.json({ ok: true, data: addRecord("jobSurveys", req.body) });
});

app.post("/api/work-item", (req, res) => {
  res.json({ ok: true, data: addRecord("workItems", req.body) });
});

app.post("/api/process-issue", (req, res) => {
  res.json({ ok: true, data: addRecord("processIssues", req.body) });
});

app.post("/api/system-replacement", (req, res) => {
  res.json({ ok: true, data: addRecord("systemReplacements", req.body) });
});

app.get("/api/job-survey", (req, res) => {
  res.json(filterRows(readData().jobSurveys, req));
});

app.get("/api/work-item", (req, res) => {
  res.json(filterRows(readData().workItems, req));
});

app.get("/api/process-issue", (req, res) => {
  res.json(filterRows(readData().processIssues, req));
});

app.get("/api/system-replacement", (req, res) => {
  res.json(filterRows(readData().systemReplacements, req));
});

app.get("/api/analytics", (req, res) => {
  const data = readData();

  const highRiskJob = data.jobSurveys.filter(r =>
    r.replaceability === "高" && Number(r.problem_score || 0) >= 4
  ).length;

  const highAutomation = data.systemReplacements.filter(r =>
    r.automation_priority === "高"
  ).length;

  const highProcessIssue = data.processIssues.filter(r =>
    Number(r.severity || 0) >= 4
  ).length;

  const moduleMap = {};
  for (const r of data.systemReplacements) {
    const key = r.suggested_module || "未填写";
    moduleMap[key] = (moduleMap[key] || 0) + 1;
  }

  const issueMap = {};
  for (const r of data.processIssues) {
    const key = r.issue_type || "未填写";
    issueMap[key] = (issueMap[key] || 0) + 1;
  }

  const departmentMap = {};
  for (const r of data.jobSurveys) {
    const key = r.department || "未填写";
    departmentMap[key] = (departmentMap[key] || 0) + 1;
  }

  res.json({
    jobCount: data.jobSurveys.length,
    workCount: data.workItems.length,
    processCount: data.processIssues.length,
    systemCount: data.systemReplacements.length,
    highRiskJob,
    highAutomation,
    highProcessIssue,
    moduleRows: Object.entries(moduleMap).map(([name, count]) => ({ name, count })),
    issueRows: Object.entries(issueMap).map(([name, count]) => ({ name, count })),
    departmentRows: Object.entries(departmentMap).map(([name, count]) => ({ name, count }))
  });
});

app.get("/api/export", (req, res) => {
  const data = readData();
  const wb = XLSX.utils.book_new();

  const sheets = [
    ["岗位调研", data.jobSurveys],
    ["工作拆解", data.workItems],
    ["流程问题", data.processIssues],
    ["系统替代", data.systemReplacements]
  ];

  for (const [name, rows] of sheets) {
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  }

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Disposition", "attachment; filename=yanhe_survey_export.xlsx");
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.send(buffer);
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.listen(PORT, () => {
  console.log(`系统已启动：http://localhost:${PORT}`);
  console.log(`后台地址：http://localhost:${PORT}/admin`);
});
