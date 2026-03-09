# 快速启动指南

## 当前状态 ✅

项目已成功启动！所有服务正在运行中。

### 运行中的服务

- **前台用户系统**: http://localhost:5173/
- **后台管理系统**: http://localhost:3001/
- **API 服务**: http://127.0.0.1:8787/

## 测试 API

打开 `test-api.html` 文件在浏览器中测试所有 API 功能。

## 默认账户

### 管理员账户
- 邮箱: `admin@example.com`
- 密码: `admin123`

### 测试用户
可以通过注册页面创建新用户，或使用 API 测试页面注册。

## 功能预览

### 前台系统 (http://localhost:5173/)
- ✅ 用户注册/登录
- ✅ 域名申请
- ✅ 域名列表管理
- ✅ 主题切换 (4种主题)
- ✅ 国际化 (中文/English)

### 后台系统 (http://localhost:3001/)
- ✅ 管理员登录
- ✅ Dashboard 统计面板
- ✅ 待审核域名列表
- ✅ 用户管理
- ✅ Cloudflare 设置
- ✅ 代理登录功能

### API 服务 (http://127.0.0.1:8787/)
- ✅ 用户认证 (注册/登录)
- ✅ 域名管理 (申请/查看/删除)
- ✅ 管理员功能 (审核/统计/用户管理)
- ✅ Mock Cloudflare API
- ✅ 内存数据库 (开发模式)

## 完整使用流程

### 1. 用户注册并申请域名

1. 访问 http://localhost:5173/
2. 点击"注册"创建账户
3. 登录后进入 Dashboard
4. 点击"申请域名"
5. 输入域名前缀（如：mysite）
6. 选择主域名（example.com）
7. 提交申请

### 2. 管理员审核域名

1. 访问 http://localhost:3001/
2. 使用管理员账户登录
   - 邮箱: admin@example.com
   - 密码: admin123
3. 点击"待审核域名"
4. 查看申请列表
5. 点击"通过"或"拒绝"

### 3. 用户查看域名状态

1. 返回前台系统
2. 点击"我的域名"
3. 查看域名状态（待审核/已通过/已拒绝）

## 项目结构

```
/apps
  /web        - 前台 (React + Vite + DaisyUI)
  /admin      - 后台 (React + Vite + DaisyUI)
  /api        - API (Hono + Cloudflare Workers)
/packages
  /ui         - UI 组件库
  /i18n       - 国际化
  /utils      - 工具函数
```

## 可用命令

```bash
# 启动所有服务
pnpm run dev

# 单独启动
pnpm run dev:web      # 前台 (端口 5173)
pnpm run dev:admin    # 后台 (端口 3001)
pnpm run dev:api      # API (端口 8787)

# 构建
pnpm run build
```

## 主题切换

在导航栏右上角可以切换 4 种主题：
- Light - 明亮主题
- Dark - 暗黑主题
- Corporate - 商务主题
- Synthwave - 赛博朋克主题

## 语言切换

在导航栏右上角可以切换语言：
- 中文
- English

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **UI**: TailwindCSS + DaisyUI
- **后端**: Hono.js + Cloudflare Workers
- **数据库**: 内存数据库 (开发) / Cloudflare D1 (生产)
- **架构**: Monorepo (pnpm workspace + Turborepo)

## 开发模式说明

当前使用内存数据库进行开发，数据在服务重启后会丢失。这是为了快速开发和测试。

生产环境请使用 Cloudflare D1 数据库，详见 `DEPLOYMENT.md`。

## 注意事项

- 前台端口: 5173
- 后台端口: 3001
- API 端口: 8787
- 数据存储在内存中，重启后清空
- 默认管理员账户已创建
