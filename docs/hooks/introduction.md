# 组合式API (Hooks)

组合式API是基于Vue 3 Composition API封装的工具函数库，提供通用的业务逻辑和状态管理能力。

## 🎯 设计理念

组合式API遵循"逻辑复用"的原则，将常用的业务逻辑抽象为可复用的函数。通过Vue 3的响应式系统，提供状态管理、数据请求、事件通信等核心功能。

## 🏗️ 设计原则

### 响应式集成
- **Vue 3兼容**: 完全基于Composition API设计
- **响应式数据**: 自动处理响应式状态更新
- **生命周期**: 与组件生命周期无缝集成
- **依赖收集**: 智能的依赖追踪和更新

### 医疗场景优化
- **业务适配**: 针对医疗业务的特殊需求优化
- **数据安全**: 遵循医疗数据安全规范
- **权限控制**: 集成角色权限和数据权限
- **合规性**: 满足医疗行业合规要求

### 跨端支持
- **小程序适配**: 支持微信小程序环境
- **H5兼容**: 完整的移动端H5支持
- **混合应用**: 适配各种混合应用框架
- **环境检测**: 自动识别运行环境


## 📦 API分类

### 🌐 数据请求 (Fetch)
基于axios封装的数据请求Hook，专为医疗应用优化

**核心功能**:
- 统一的HTTP请求封装 (GET、POST、PUT、DELETE)
- 自动token管理和认证处理
- 错误拦截和统一处理
- 小程序环境适配

**特色能力**:
- **医疗场景优化**: 针对医疗数据的特殊处理
- **登录态管理**: 自动处理token过期和重新登录
- **错误监控**: 集成Sentry错误追踪
- **小程序适配**: 支持微信小程序环境

**使用示例**:
```javascript
import { useFetch } from '@/hooks/fetch'

const fetch = useFetch()

// GET请求
const [data, error] = await fetch('get', '/api/patients', { page: 1 })

// POST请求
const [result, error] = await fetch('post', '/api/diagnosis', { 
  patientId: '123',
  symptoms: ['发热', '咳嗽'] 
})
```

**错误处理机制**:
- 401未授权自动跳转登录页
- 业务错误统一toast提示
- 网络错误友好降级处理
- 错误信息自动上报

### 🔗 兼容链接 (Compatible Link)
处理系统间链接跳转的工具函数

**核心功能**:
- 自动拼接基础URL和查询参数
- token参数自动注入
- 环境变量配置支持
- URL参数标准化处理

**应用场景**:
- 跨系统页面跳转
- 第三方服务集成
- 微信小程序页面跳转
- 外部链接参数传递

**使用示例**:
```javascript
import { useCompatibleLink } from '@/hooks/compatible-link'

const buildLink = useCompatibleLink()

// 构建带token的跳转链接
const url = buildLink('/pages/patient/detail', { 
  patientId: '123',
  from: 'diagnosis' 
})
// 输出: https://domain.com/pages/patient/detail?token=xxx&patientId=123&from=diagnosis
```

### 📡 事件通信 (Mitt)
基于mitt库的事件总线管理

**核心功能**:
- 全局事件发布订阅
- 支持一次性事件监听
- 组件间通信桥梁
- 内存泄漏防护

**设计特点**:
- **轻量高效**: 基于mitt库的最小实现
- **类型安全**: 支持TypeScript类型定义
- **生命周期管理**: 自动清理事件监听
- **延迟执行**: 内置100ms延迟优化

**使用示例**:
```javascript
import { useMitt } from '@/hooks/mitt'

const emitter = useMitt()

// 发布事件
emitter.emit('patient:updated', { patientId: '123' })

// 订阅事件
emitter.on('patient:updated', (data) => {
  console.log('患者信息已更新:', data)
})

// 一次性监听
emitter.once('diagnosis:complete', (data) => {
  console.log('诊断完成:', data)
})
```

**常用事件类型**:
- `patient:*` - 患者相关事件
- `diagnosis:*` - 诊断相关事件
- `prescription:*` - 处方相关事件
- `order:*` - 订单相关事件


## 💡 使用指南

### 基础用法
```javascript
// 在组件中使用
import { useFetch, useMitt, useCompatibleLink } from '@/hooks'

export default {
  setup() {
    const fetch = useFetch()
    const emitter = useMitt()
    const buildLink = useCompatibleLink()
    
    // 使用hooks的功能
    return {
      fetch,
      emitter,
      buildLink
    }
  }
}
```

### 组合使用
不同的hooks可以组合使用实现复杂功能：
```javascript
const { fetch, emitter } = useHooks()

// 数据请求完成后发布事件
const loadPatientData = async (patientId) => {
  const [data, error] = await fetch('get', '/api/patients/' + patientId)
  if (!error) {
    emitter.emit('patient:loaded', data)
  }
  return [data, error]
}
```



## 🔧 扩展指南

### 自定义Hook
```javascript
// 创建自定义医疗数据Hook
export const useMedicalData = () => {
  const fetch = useFetch()
  const emitter = useMitt()
  
  const getDiagnosisList = (patientId) => {
    return fetch('get', '/api/diagnosis', { patientId })
  }
  
  const createPrescription = (data) => {
    return fetch('post', '/api/prescription', data)
  }
  
  return {
    getDiagnosisList,
    createPrescription
  }
}
```

### 类型定义
```typescript
// TypeScript类型支持
interface FetchResponse<T = any> {
  data: T
  error?: string
  headers?: Record<string, string>
}

interface EmitterEvents {
  'patient:updated': { patientId: string }
  'diagnosis:complete': { diagnosisId: string }
}
```

