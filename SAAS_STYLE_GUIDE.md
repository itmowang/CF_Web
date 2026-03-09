# SaaS 风格优化指南

## 设计系统 Design System

### 间距系统 Spacing System
```css
/* 页面容器 */
.page-container { @apply px-4 md:px-6 py-6 md:py-8 max-w-7xl mx-auto; }

/* 区块间距 */
.section-gap { @apply space-y-6; }

/* 卡片间距 */
.card-gap { @apply gap-4 md:gap-6; }

/* 内容间距 */
.content-padding { @apply p-4 md:p-6; }
```

### 卡片样式 Card Styles
```css
/* 标准卡片 */
.card-standard { @apply card bg-base-100 shadow-lg rounded-lg border border-base-300; }

/* 悬停卡片 */
.card-hover { @apply hover:shadow-xl hover:-translate-y-1 transition-all duration-300; }

/* 渐变卡片 */
.card-gradient { @apply bg-gradient-to-br from-base-100 to-base-200; }
```

### 按钮系统 Button System
```css
/* 主要按钮 */
.btn-primary { @apply btn btn-primary gap-2 shadow-md; }

/* 次要按钮 */
.btn-secondary { @apply btn btn-outline gap-2; }

/* 小按钮 */
.btn-sm { @apply btn btn-sm gap-1; }
```

### 表单系统 Form System
```css
/* 表单组 */
.form-group { @apply space-y-2; }

/* 表单标签 */
.form-label { @apply label-text font-semibold; }

/* 表单输入 */
.form-input { @apply input input-bordered w-full; }
```

### 响应式断点 Responsive Breakpoints
- Mobile: < 768px (单列)
- Tablet: 768px - 1024px (双列)
- Desktop: > 1024px (多列)

## 页面结构 Page Structure

### 标准页面模板
```tsx
<div className="px-4 md:px-6 py-6 md:py-8 max-w-7xl mx-auto space-y-6">
  {/* Header */}
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
    <div>
      <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">Title</h1>
      <p className="text-base-content/60 mt-1">Description</p>
    </div>
    <div className="flex gap-2">
      {/* Actions */}
    </div>
  </div>

  {/* Content */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
    {/* Cards */}
  </div>
</div>
```

## 组件规范 Component Specifications

### 统计卡片 Stats Card
```tsx
<div className="stats shadow-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
  <div className="stat p-4 md:p-6">
    <div className="stat-figure text-primary">
      <Icon className="w-8 h-8 md:w-10 h-10" />
    </div>
    <div className="stat-title text-sm md:text-base">Title</div>
    <div className="stat-value text-2xl md:text-3xl lg:text-4xl">Value</div>
    <div className="stat-desc text-xs md:text-sm">Description</div>
  </div>
</div>
```

### 操作卡片 Action Card
```tsx
<Card className="p-4 md:p-6 border border-base-300 shadow-lg hover:shadow-xl transition-all">
  <h3 className="text-lg md:text-xl font-bold mb-4">Title</h3>
  <div className="space-y-3">
    {/* Content */}
  </div>
</Card>
```

### 表格容器 Table Container
```tsx
<Card className="overflow-hidden border border-base-300 shadow-xl">
  <div className="overflow-x-auto">
    <Table columns={columns} data={data} />
  </div>
</Card>
```

### 表单容器 Form Container
```tsx
<Card className="p-4 md:p-6 border border-base-300 shadow-xl">
  <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
    <div className="form-control">
      <label className="label">
        <span className="label-text font-semibold">Label</span>
      </label>
      <input className="input input-bordered w-full" />
    </div>
    <Button type="submit" className="w-full md:w-auto">Submit</Button>
  </form>
</Card>
```

## 颜色使用 Color Usage

### 状态颜色 Status Colors
- Success: `badge-success`, `text-success`, `bg-success/10`
- Warning: `badge-warning`, `text-warning`, `bg-warning/10`
- Error: `badge-error`, `text-error`, `bg-error/10`
- Info: `badge-info`, `text-info`, `bg-info/10`

### 渐变背景 Gradient Backgrounds
```css
/* 主色渐变 */
.gradient-primary { @apply bg-gradient-to-br from-primary/10 via-base-100 to-primary/5; }

/* 次色渐变 */
.gradient-secondary { @apply bg-gradient-to-br from-secondary/10 via-base-100 to-secondary/5; }

/* 多色渐变 */
.gradient-multi { @apply bg-gradient-to-r from-primary via-secondary to-accent; }
```

## 图标使用 Icon Usage

### 图标大小 Icon Sizes
- Extra Small: `w-3 h-3`
- Small: `w-4 h-4`
- Medium: `w-5 h-5`
- Large: `w-6 h-6`
- Extra Large: `w-8 h-8`

### 图标容器 Icon Container
```tsx
<div className="p-2 md:p-3 bg-primary/10 rounded-lg">
  <Icon className="w-5 h-5 md:w-6 h-6 text-primary" />
</div>
```

## 响应式规则 Responsive Rules

### 文字大小 Text Sizes
```css
/* 标题 */
h1 { @apply text-2xl md:text-3xl lg:text-4xl; }
h2 { @apply text-xl md:text-2xl lg:text-3xl; }
h3 { @apply text-lg md:text-xl lg:text-2xl; }

/* 正文 */
p { @apply text-sm md:text-base; }
```

### 间距调整 Spacing Adjustments
```css
/* 内边距 */
.responsive-padding { @apply p-4 md:p-6 lg:p-8; }

/* 外边距 */
.responsive-margin { @apply m-4 md:m-6 lg:m-8; }

/* 间隙 */
.responsive-gap { @apply gap-4 md:gap-6 lg:gap-8; }
```

### 网格布局 Grid Layout
```css
/* 自适应网格 */
.grid-responsive { @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6; }

/* 侧边栏布局 */
.grid-sidebar { @apply grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6; }
```

## 动画效果 Animations

### 过渡动画 Transitions
```css
/* 标准过渡 */
.transition-standard { @apply transition-all duration-300; }

/* 悬停效果 */
.hover-lift { @apply hover:-translate-y-1 hover:shadow-xl; }

/* 缩放效果 */
.hover-scale { @apply hover:scale-105; }
```

### 加载状态 Loading States
```tsx
{loading && (
  <div className="flex items-center justify-center h-64">
    <span className="loading loading-spinner loading-lg text-primary"></span>
  </div>
)}
```

### 空状态 Empty States
```tsx
<Card className="text-center py-12 md:py-16">
  <div className="flex flex-col items-center gap-4">
    <div className="p-4 bg-base-300/50 rounded-full">
      <Icon className="w-12 h-12 md:w-16 h-16 text-base-content/30" />
    </div>
    <div>
      <h3 className="text-lg md:text-xl font-semibold mb-2">Empty State</h3>
      <p className="text-sm md:text-base text-base-content/60">Description</p>
    </div>
  </div>
</Card>
```

## 最佳实践 Best Practices

### 1. 移动优先 Mobile First
- 始终从移动端开始设计
- 使用 `md:` 和 `lg:` 断点添加桌面样式
- 确保触摸目标至少 44x44px

### 2. 一致性 Consistency
- 使用统一的间距系统
- 保持颜色使用一致
- 统一按钮和表单样式

### 3. 可访问性 Accessibility
- 使用语义化 HTML
- 提供适当的 ARIA 标签
- 确保足够的颜色对比度

### 4. 性能优化 Performance
- 使用 CSS 过渡而非 JavaScript
- 避免过度使用阴影和渐变
- 优化图片和图标

### 5. 用户体验 User Experience
- 提供清晰的视觉反馈
- 使用加载状态
- 显示有意义的错误消息
- 提供空状态设计
