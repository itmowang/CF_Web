# 🚀 从这里开始

欢迎使用 Subdomain Manager！这是你的部署起点。

---

## 📍 你在这里

```
你 → START_HERE.md → 选择部署方式 → 成功上线 🎉
```

---

## 🎯 三步部署

### 1️⃣ 准备环境

确保已安装：
- Node.js 18+
- pnpm
- wrangler

还没安装？运行检查脚本：

**Windows:**
```powershell
.\pre-deploy-check.ps1
```

**Linux/Mac:**
```bash
./pre-deploy-check.sh
```

### 2️⃣ 一键部署

**Windows:**
```powershell
.\deploy.ps1
```

**Linux/Mac:**
```bash
./deploy.sh
```

### 3️⃣ 初始化配置

按照部署脚本的提示完成：
- 初始化数据库
- 配置环境变量
- 测试访问

---

## 📚 需要帮助？

### 🆕 第一次部署？

👉 阅读 [DEPLOYMENT_WALKTHROUGH.md](./DEPLOYMENT_WALKTHROUGH.md)

这是一个完整的分步指南，从零开始教你部署。

### ⚡ 想快速上手？

👉 阅读 [QUICK_DEPLOY.md](./QUICK_DEPLOY.md)

快速部署指南，10 分钟内完成部署。

### 🔧 需要详细配置？

👉 阅读 [DEPLOYMENT.md](./DEPLOYMENT.md)

完整的部署文档，包含所有配置选项。

### 📖 想了解项目？

👉 阅读 [README.md](./README.md)

项目概述、功能特性、技术栈介绍。

### 🎓 需要速查？

👉 阅读 [DEPLOY_QUICK_REFERENCE.md](./DEPLOY_QUICK_REFERENCE.md)

常用命令和故障排查速查表。

---

## ⏱️ 需要多长时间？

- **首次部署**: 30-35 分钟
- **再次部署**: 10-15 分钟
- **仅更新代码**: 5 分钟

---

## ✅ 准备好了吗？

选择你的操作系统，开始部署：

### Windows 用户

```powershell
# 检查环境
.\pre-deploy-check.ps1

# 开始部署
.\deploy.ps1
```

### Linux/Mac 用户

```bash
# 检查环境
./pre-deploy-check.sh

# 开始部署
./deploy.sh
```

---

## 🎉 部署成功后

访问你的应用：

- **前台**: https://subdomain-manager-web.pages.dev
- **后台**: https://subdomain-manager-admin.pages.dev
- **API**: https://subdomain-manager-api.your-subdomain.workers.dev

默认管理员账户：
- 邮箱: `admin@example.com`
- 密码: `admin123`

⚠️ **重要**: 首次登录后立即修改密码！

---

## 💡 提示

- 📱 保存 [DEPLOY_QUICK_REFERENCE.md](./DEPLOY_QUICK_REFERENCE.md) 作为书签
- 📝 记录你的 API URL 和其他重要信息
- 🔐 妥善保管 JWT_SECRET 和 API Token
- 💾 部署成功后设置定期备份

---

## 🆘 遇到问题？

1. 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 的故障排查部分
2. 运行 `check-deployment.sh` 检查部署状态
3. 查看日志：`wrangler tail subdomain-manager-api`

---

## 📞 获取更多帮助

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)

---

**准备好了？让我们开始吧！** 🚀

选择上面的命令，开始你的部署之旅！
