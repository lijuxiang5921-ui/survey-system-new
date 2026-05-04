# 言和客服组织调研系统｜Render稳定版

这版专门为 Render 免费部署做了简化：
- 不使用 better-sqlite3
- 不需要数据库编译
- 使用 JSON 文件临时存储数据
- 支持前台填报、后台查看、筛选、Excel导出

## 本地运行

```bash
npm install
npm start
```

打开：

```text
http://localhost:3000
```

后台：

```text
http://localhost:3000/admin
```

## Render 部署配置

Build Command：

```bash
npm install
```

Start Command：

```bash
npm start
```

无需添加环境变量。

## 重要提醒

Render 免费版的本地文件存储可能在重启后丢失，正式长期使用建议：
1. 定期点击后台“导出Excel”备份
2. 后续升级为数据库版
3. 或改用飞书多维表格/正式服务器部署

这版适合第一轮组织调研快速收集数据。
