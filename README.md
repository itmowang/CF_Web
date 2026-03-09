# 服务中心 - 免费域名与邮件服务

一个基于 Cloudflare Workers 和 Pages 的免费互联网服务平台，提供二级域名管理和邮件转发服务。

## 🌟 特性

- 🆓 **完全免费** - 所有服务永久免费使用
- ⚡ **快速部署** - 基于 Cloudflare 全球 CDN
- 🔒 **安全可靠** - 企业级安全保障
- 🌍 **国际化** - 支持中文和英文
- 📱 **响应式设计** - 完美支持移动端

## 🚀 服务

### 二级域名管理 ✅
- 免费申请专属二级域名
- 自定义 DNS 记录
- 即时生效
- 稳定可靠

### 邮件转发服务 🚧
- 开发中，敬请期待

## 🏗️ 技术栈

- **前端**: React 18 + TypeScript + Vite + TailwindCSS + DaisyUI
- **后端**: Hono + Cloudflare Workers
- **数据库**: Cloudflare D1 (SQLite)
- **部署**: Cloudflare Pages + Workers
- **构建工具**: Turborepo + pnpm

## 📦 项目结构

```
.
├── apps/
│   ├── landing/          # 官网引导页
│   ├── web/              # 用户前台（域名管理）
│   ├── admin/            # 管理后台
│   └── api/              # API 服务
├── packages/
│   ├── ui/               # 共享 UI 组件
│   ├── utils/            # 工具函数
│   └── i18n/             # 国际化
└── README.md
```

## 🛠️ 开发

### 环境要求

- Node.js 18+
- pnpm 8+
- Cloudflare 账号

### 安装依赖

```bash
pnpm install
```

### 本地开发

```bash
# 启动 API 服务
cd apps/api
pnpm run dev

# 启动前台
cd apps/web
pnpm run dev

# 启动后台
cd apps/admin
pnpm run dev

# 启动官网
cd apps/landing
pnpm run dev
```

### 构建

```bash
pnpm run build
```

### 部署

```bash
# 部署 API
cd apps/api
wrangler deploy

# 部署前台
cd apps/web
wrangler pages deploy dist --project-name=subdomain-manager-web

# 部署后台
cd apps/admin
wrangler pages deploy dist --project-name=subdomain-manager-admin

# 部署官网
cd apps/landing
wrangler pages deploy dist --project-name=subdomain-manager-landing
```

## 🔧 配置

### 数据库初始化

1. 创建 D1 数据库
```bash
wrangler d1 create subdomain-manager
```

2. 执行数据库迁移
```bash
cd apps/api
wrangler d1 execute subdomain-manager --remote --file=./schema.sql
wrangler d1 execute subdomain-manager --remote --file=./init-admin.sql
```

### 环境变量

在 `apps/api/wrangler.toml` 中配置：
- `JWT_SECRET`: JWT 密钥

在各应用的 `.env.production` 中配置：
- `VITE_API_URL`: API 地址

## 📝 默认管理员账号

- 邮箱: `admin@example.com`
- 密码: `admin123`

⚠️ 部署后请立即修改默认密码！

## 🌐 在线演示

- 官网: https://subdomain-manager-landing.pages.dev
- 用户前台: https://subdomain-manager-web.pages.dev
- 管理后台: https://subdomain-manager-admin.pages.dev

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题，请提交 Issue。
