# 测试用例生成系统 - 前端

基于 Vue 3 + TypeScript + Element Plus 的测试用例生成系统前端应用。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - JavaScript 的超集
- **Vite** - 下一代前端构建工具
- **Element Plus** - 基于 Vue 3 的组件库
- **Pinia** - Vue 的状态管理库
- **Vue Router** - Vue.js 官方路由
- **Axios** - HTTP 客户端

## 项目结构

```
frontend/
├── src/
│   ├── api/              # API 接口封装
│   ├── assets/           # 静态资源
│   ├── components/       # 公共组件
│   ├── router/           # 路由配置
│   ├── stores/           # Pinia 状态管理
│   ├── types/            # TypeScript 类型定义
│   ├── utils/            # 工具函数
│   ├── views/            # 页面组件
│   ├── App.vue           # 根组件
│   └── main.ts           # 入口文件
├── index.html            # HTML 模板
├── vite.config.ts        # Vite 配置
├── tsconfig.json         # TypeScript 配置
└── package.json          # 项目依赖
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 功能特性

- ✅ 需求管理：创建、查看、删除需求
- ✅ AI 生成：使用 AI 自动生成测试用例
- ✅ 用例编辑：在线编辑测试用例
- ✅ 标注系统：对用例进行质量标注
- ✅ 导出功能：导出测试用例为 Excel
- ✅ 实时进度：WebSocket 实时显示生成进度

## 开发说明

### API 代理

开发环境下，API 请求会被代理到 `http://localhost:8080`，可以在 `vite.config.ts` 中修改：

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    }
  }
}
```

### 类型定义

所有类型定义都在 `src/types/` 目录下，使用 TypeScript 提供类型安全。

### 状态管理

使用 Pinia 进行状态管理，Store 定义在 `src/stores/` 目录下。

## 环境变量

创建 `.env.development` 文件：

```
VITE_API_BASE_URL=http://localhost:8080
```

## 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88
