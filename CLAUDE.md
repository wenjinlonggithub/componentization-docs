# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在此代码仓库中工作提供指导。

**重要提醒：始终使用中文回复用户。**

## 开发命令

- `pnpm dev` - 启动 Vite 开发服务器
- `pnpm docs:dev` - 启动 VitePress 文档开发服务器  
- `pnpm docs:build` - 构建生产环境文档
- `pnpm docs:preview` - 预览构建的文档

## 项目架构

这是一个**互联网医院前端组件化仓库**，基于 Vue 3、Vite 和 VitePress 构建文档。项目采用基于组件的架构，分为四个主要类别：

### 组件分类

1. **原子组件** (`src/atomic/`) - 基础 UI 元素，如按钮、加载状态、空状态
2. **标准组件** (`src/standard/`) - 通用可复用组件，如列表和空提示
3. **业务组件** (`src/business/`) - 医疗场景特定组件（医生卡片、患者卡片、医疗选择器）
4. **模块组件** (`src/module/`) - 完整功能模块，如病历、订单和开处方工作流

### 技术要点

- **框架**: Vue 3 with `<script setup>` SFCs
- **构建工具**: Vite with auto-generated routes using `vite-plugin-pages`
- **UI 库**: Vant 4.x with auto-import resolver
- **样式**: PostCSS with px-to-vw conversion (750px design viewport)
- **路由**: File-based routing with separate base routes for each component category
- **文档**: VitePress with demo preview integration

### 项目结构

组件在 `src/`（实现）和 `docs/`（文档）之间镜像：
- 每个组件都有 `.vue` 实现和 `.md` 文档
- 文档包含实时演示组件
- 为原子、业务、标准和模块组件目录自动生成路由

### 移动端优先配置

项目针对移动端开发配置：
- 750px 设计视口转换为 vw 单位
- Vant touch emulator 用于桌面测试
- 为移动设备优化的响应式设计

### 开发模式

- 组件遵循 Vue 3 composition API 模式
- 使用配置对象（`config.js`）进行组件定制
- 医疗特定业务逻辑封装在业务组件中
- 提供通用功能的 hooks，如身份验证和数据获取