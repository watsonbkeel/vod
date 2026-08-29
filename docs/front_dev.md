好的，我直接在对话中输出详细的前端开发规范文档：

---

# v.bkeel.com 学生作品功能 - 详细前端开发规范文档

**文档目的**：提供完整的视觉设计规范、布局细节、组件设计和实现指南，确保开发出的页面效果一致。

---

## 一、设计系统规范

### 1.1 颜色系统

参考现有站点风格，使用以下颜色规范：

```css
/* 主色调 */
--primary-color: #2563eb;        /* 主题蓝色，用于CTA按钮、链接 */
--primary-hover: #1d4ed8;        /* 按钮悬停色 */
--primary-light: #dbeafe;        /* 浅蓝色背景 */

/* 文字颜色 */
--text-primary: #1f2937;         /* 主要文字 */
--text-secondary: #6b7280;       /* 次要文字、说明文字 */
--text-tertiary: #9ca3af;        /* 辅助信息 */

/* 背景颜色 */
--bg-primary: #ffffff;           /* 主背景 */
--bg-secondary: #f9fafb;         /* 次级背景、卡片背景 */
--bg-tertiary: #f3f4f6;          /* 三级背景 */

/* 边框颜色 */
--border-color: #e5e7eb;         /* 默认边框 */
--border-light: #f3f4f6;         /* 浅色边框 */

/* 标签颜色 */
--tag-blue: #3b82f6;
--tag-green: #10b981;
--tag-purple: #8b5cf6;
--tag-orange: #f59e0b;
--tag-red: #ef4444;

/* 成功/警告/错误色 */
--success: #10b981;
--warning: #f59e0b;
--error: #ef4444;
```

### 1.2 字体系统

```css
/* 字体家族 */
--font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

/* 字体大小 */
--text-xs: 12px;      /* 辅助信息 */
--text-sm: 14px;      /* 次要文字 */
--text-base: 16px;    /* 正文 */
--text-lg: 18px;      /* 小标题 */
--text-xl: 20px;      /* 卡片标题 */
--text-2xl: 24px;     /* 页面副标题 */
--text-3xl: 30px;     /* 页面主标题 */
--text-4xl: 36px;     /* Banner标题 */

/* 字重 */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;

/* 行高 */
--line-height-tight: 1.25;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;
```

### 1.3 间距系统

```css
/* 间距单位（8px基础网格） */
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### 1.4 圆角系统

```css
--radius-sm: 4px;     /* 标签、小按钮 */
--radius-md: 8px;     /* 卡片、输入框 */
--radius-lg: 12px;    /* 大卡片 */
--radius-xl: 16px;    /* Banner、大图 */
--radius-full: 9999px; /* 圆形头像、徽章 */
```

### 1.5 阴影系统

```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-base: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
```

### 1.6 布局规范

```css
/* 容器宽度 */
--container-sm: 640px;
--container-md: 768px;
--container-lg: 1024px;
--container-xl: 1280px;
--container-2xl: 1536px;

/* 页面最大宽度 */
--page-max-width: 1280px;

/* 页面左右padding */
--page-padding-mobile: 16px;
--page-padding-desktop: 24px;
```

---

## 二、页面布局详细规范

### 2.1 整体布局结构

所有页面采用统一的布局结构：

```
┌─────────────────────────────────────┐
│           导航栏 (Header)            │ 高度：64px
├─────────────────────────────────────┤
│                                     │
│           页面内容区域               │ 最小高度：calc(100vh - 64px - 200px)
│      (max-width: 1280px)           │
│                                     │
├─────────────────────────────────────┤
│           页尾 (Footer)             │ 高度：200px
└─────────────────────────────────────┘
```

---

## 三、核心页面详细设计规范

### 页面1：学生列表页 (`/students`)

#### 布局结构

```
┌────────────────────────────────────────────────────┐
│  顶部Banner区                                       │
│  - 标题："他们都做出了真实作品"                      │
│  - 副标题："来自9-15岁学生的真实项目"                │
│  - 数据展示："已有 23 位学生输出 45 个作品"          │
├────────────────────────────────────────────────────┤
│  Tab切换区                                          │
│  [ 按学生查看 ] [ 按作品类型查看 ]                  │
├────────────────────────────────────────────────────┤
│  筛选工具栏                                         │
│  [年龄段▼] [作品数量▼] [作品类型▼] [搜索框]        │
├────────────────────────────────────────────────────┤
│  学生卡片网格区                                     │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐    │
│  │ 卡片1  │ │ 卡片2  │ │ 卡片3  │ │ 卡片4  │    │
│  └────────┘ └────────┘ └────────┘ └────────┘    │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐    │
│  │ 卡片5  │ │ 卡片6  │ │ 卡片7  │ │ 卡片8  │    │
│  └────────┘ └────────┘ └────────┘ └────────┘    │
└────────────────────────────────────────────────────┘
```

#### 顶部Banner详细设计

```html
<div class="banner-section">
  <div class="banner-content">
    <h1 class="banner-title">他们都做出了真实作品</h1>
    <p class="banner-subtitle">来自9-15岁学生的真实项目</p>
    <div class="banner-stats">
      <span class="stat-item">
        <span class="stat-number">23</span>
        <span class="stat-label">位学生</span>
      </span>
      <span class="stat-divider">·</span>
      <span class="stat-item">
        <span class="stat-number">45</span>
        <span class="stat-label">个作品</span>
      </span>
    </div>
  </div>
</div>
```

```css
.banner-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60px 24px;
  text-align: center;
  margin-bottom: 48px;
}

.banner-content {
  max-width: 800px;
  margin: 0 auto;
}

.banner-title {
  font-size: 36px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 12px;
  line-height: 1.2;
}

.banner-subtitle {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 24px;
}

.banner-stats {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 4px;
}

.stat-divider {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.5);
}

/* 响应式 */
@media (max-width: 768px) {
  .banner-section {
    padding: 40px 16px;
  }
  
  .banner-title {
    font-size: 28px;
  }
  
  .stat-number {
    font-size: 24px;
  }
}
```

#### Tab切换区详细设计

```html
<div class="tab-container">
  <button class="tab-button active">
    <svg class="tab-icon"><!-- 学生图标 --></svg>
    按学生查看
  </button>
  <button class="tab-button">
    <svg class="tab-icon"><!-- 作品图标 --></svg>
    按作品类型查看
  </button>
</div>
```

```css
.tab-container {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 32px;
  padding: 0 24px;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  font-size: 16px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-button:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.tab-button.active {
  border-color: #2563eb;
  background: #2563eb;
  color: #ffffff;
}

.tab-icon {
  width: 20px;
  height: 20px;
}

/* 响应式 */
@media (max-width: 768px) {
  .tab-container {
    flex-direction: column;
  }
  
  .tab-button {
    width: 100%;
    justify-content: center;
  }
}
```

#### 学生卡片详细设计

```html
<div class="student-card">
  <div class="student-card-avatar">
    <img src="avatar.png" alt="学生昵称" />
    <div class="project-count-badge">3</div>
  </div>
  <div class="student-card-content">
    <h3 class="student-name">小明同学</h3>
    <p class="student-info">10岁 · 学习6个月</p>
    <p class="student-intro">喜欢做游戏和小工具，目标是做一个帮助同学的学习助手</p>
    <div class="student-projects-preview">
      <img src="project1.png" class="project-thumb" />
      <img src="project2.png" class="project-thumb" />
      <img src="project3.png" class="project-thumb" />
    </div>
    <div class="student-stats">
      <span class="stat-badge">
        <svg class="stat-icon"><!-- 作品图标 --></svg>
        3个作品
      </span>
      <span class="stat-badge">
        <svg class="stat-icon"><!-- 标签图标 --></svg>
        小程序 · 网站
      </span>
    </div>
  </div>
</div>
```

```css
.student-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
}

.student-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
  border-color: #2563eb;
}

.student-card-avatar {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 16px;
}

.student-card-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #f3f4f6;
}

.project-count-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background: #2563eb;
  color: #ffffff;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  border: 3px solid #ffffff;
}

.student-card-content {
  text-align: center;
}

.student-name {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.student-info {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 12px;
}

.student-intro {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 16px;
  min-height: 44px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.student-projects-preview {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.project-thumb {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid #e5e7eb;
}

.student-stats {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.stat-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: #f3f4f6;
  border-radius: 9999px;
  font-size: 12px;
  color: #6b7280;
}

.stat-icon {
  width: 14px;
  height: 14px;
}

/* 网格布局 */
.students-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  padding: 0 24px;
  max-width: 1280px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .students-grid {
    grid-template-columns: 1fr;
    padding: 0 16px;
  }
}
```

---

### 页面2：学生个人主页 (`/students/[id]`)

#### 布局结构

```
┌────────────────────────────────────────────────────┐
│  学生介绍卡片                                       │
│  ┌──────────────────────────────────────────┐    │
│  │ [头像]  小明同学                          │    │
│  │         10岁 · 学习6个月 · 完成3个作品    │    │
│  │         个人介绍文字...                   │    │
│  └──────────────────────────────────────────┘    │
├────────────────────────────────────────────────────┤
│  作品列表标题                                       │
│  "TA的作品" (3)                                    │
├────────────────────────────────────────────────────┤
│  作品卡片列表                                       │
│  ┌──────────────────────────────────────────┐    │
│  │ [缩略图] 作品1标题                        │    │
│  │          类型标签 · 完成时间              │    │
│  │          作品简介...                      │    │
│  └──────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────┐    │
│  │ [缩略图] 作品2标题                        │    │
│  └──────────────────────────────────────────┘    │
├────────────────────────────────────────────────────┤
│  转化区                                            │
│  "想让孩子也做出真实作品？"                        │
│  [查看课程详情]                                    │
└────────────────────────────────────────────────────┘
```

#### 学生介绍卡片详细设计

```html
<div class="student-profile-card">
  <div class="profile-header">
    <div class="profile-avatar-large">
      <img src="avatar.png" alt="小明同学" />
    </div>
    <div class="profile-info">
      <h1 class="profile-name">小明同学</h1>
      <div class="profile-meta">
        <span class="meta-item">
          <svg class="meta-icon"><!-- 年龄图标 --></svg>
          10岁
        </span>
        <span class="meta-divider">·</span>
        <span class="meta-item">
          <svg class="meta-icon"><!-- 时钟图标 --></svg>
          学习6个月
        </span>
        <span class="meta-divider">·</span>
        <span class="meta-item">
          <svg class="meta-icon"><!-- 作品图标 --></svg>
          完成3个作品
        </span>
      </div>
    </div>
  </div>
  <div class="profile-intro">
    <p>喜欢做游戏和小工具，目标是做一个帮助同学的学习助手。在学习过程中，从最开始的简单页面到现在能独立完成小程序，每次完成作品都特别有成就感！</p>
  </div>
</div>
```

```css
.student-profile-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 32px;
  margin: 32px auto;
  max-width: 900px;
}

.profile-header {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 24px;
}

.profile-avatar-large {
  flex-shrink: 0;
}

.profile-avatar-large img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #f3f4f6;
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 12px;
}

.profile-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 16px;
  color: #6b7280;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.meta-icon {
  width: 18px;
  height: 18px;
}

.meta-divider {
  color: #d1d5db;
}

.profile-intro {
  font-size: 16px;
  line-height: 1.75;
  color: #4b5563;
  padding: 20px;
  background: #f9fafb;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .student-profile-card {
    padding: 24px 16px;
  }
  
  .profile-header {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .profile-name {
    font-size: 24px;
  }
  
  .profile-meta {
    justify-content: center;
  }
}
```

#### 作品列表项详细设计

```html
<div class="project-list-item">
  <div class="project-thumbnail">
    <img src="project-cover.png" alt="作品标题" />
    <div class="project-type-badge">小程序</div>
  </div>
  <div class="project-info">
    <h3 class="project-title">单词好简单</h3>
    <div class="project-meta">
      <span class="project-date">2026年7月</span>
      <span class="meta-divider">·</span>
      <span class="project-type">小程序</span>
    </div>
    <p class="project-description">
      围绕英语单词学习设计的练习型小程序，帮助孩子把学习任务拆成可操作的功能，支持单词卡片、测验和进度追踪。
    </p>
    <div class="project-tags">
      <span class="tag">教育</span>
      <span class="tag">工具</span>
    </div>
  </div>
  <div class="project-action">
    <svg class="arrow-icon"><!-- 右箭头 --></svg>
  </div>
</div>
```

```css
.project-list-item {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  margin-bottom: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.project-list-item:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  transform: translateX(4px);
  border-color: #2563eb;
}

.project-thumbnail {
  position: relative;
  flex-shrink: 0;
  width: 160px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
}

.project-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.project-type-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 12px;
  background: rgba(37, 99, 235, 0.9);
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
}

.project-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.project-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.project-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 12px;
}

.project-description {
  font-size: 14px;
  line-height: 1.6;
  color: #4b5563;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.project-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tag {
  padding: 4px 12px;
  background: #f3f4f6;
  color: #6b7280;
  font-size: 12px;
  border-radius: 4px;
}

.project-action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.arrow-icon {
  width: 24px;
  height: 24px;
  color: #9ca3af;
  transition: all 0.3s;
}

.project-list-item:hover .arrow-icon {
  color: #2563eb;
  transform: translateX(4px);
}

@media (max-width: 768px) {
  .project-list-item {
    flex-direction: column;
  }
  
  .project-thumbnail {
    width: 100%;
    height: 180px;
  }
  
  .project-action {
    display: none;
  }
}
```

---

### 页面3：作品详情页 (`/projects/[id]`)

#### 布局结构

```
┌────────────────────────────────────────────────────┐
│  作品头部信息                                       │
│  作品标题                                          │
│  [学生头像] 小明同学 · 10岁 · 2026年7月           │
│  [小程序] [教育] [工具]                            │
├────────────────────────────────────────────────────┤
│  作品介绍                                          │
│  问题/场景描述                                      │
│  核心功能列表                                       │
├────────────────────────────────────────────────────┤
│  作品展示                                          │
│  ┌────────────────────────────────────────┐      │
│  │      作品截图轮播                      │      │
│  │      或二维码                          │      │
│  └────────────────────────────────────────┘      │
├────────────────────────────────────────────────────┤
│  学生说                                            │
│  学生复盘感想...                                   │
├────────────────────────────────────────────────────┤
│  相关推荐                                          │
│  [作品卡片1] [作品卡片2] [作品卡片3]              │
├────────────────────────────────────────────────────┤
│  转化区（固定底部）                                │
│  "想让孩子也做出这样的作品？"                      │
│  [查看课程详情]                                    │
└────────────────────────────────────────────────────┘
```

#### 作品头部详细设计

```html
<div class="project-header">
  <h1 class="project-title-large">单词好简单</h1>
  <div class="project-author">
    <img src="avatar.png" class="author-avatar" alt="小明同学" />
    <div class="author-info">