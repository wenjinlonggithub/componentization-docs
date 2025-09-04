---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "互联网医院"
  text: "后端组件化架构仓库"
  tagline: 为互联网医院提供标准化、可扩展、高可用的后端组件化架构方案
  actions:
    - theme: alt
      text: 应用服务层
      link: /application/introduction
    - theme: alt
      text: 领域服务层
      link: /domain/introduction
    - theme: alt
      text: 基础服务层
      link: /infrastructure/introduction
    - theme: alt
      text: 基础组件层
      link: /foundation/introduction

features:
  - title: 🏗️ 四层后端组件化架构
    details: 基础组件→基础服务→领域服务→应用服务的分层体系，清晰的服务边界和依赖关系，确保系统的可维护性和可扩展性。
  - title: ⚙️ 高度可配置
    details: 基于Nacos配置中心实现动态配置，支持多环境配置、服务发现、负载均衡的灵活配置，满足不同部署需求。
  - title: 🔗 服务间解耦
    details: 采用Feign声明式服务调用，各层级服务可独立部署和扩缩容，支持熔断降级减少系统风险。
  - title: 📚 开箱即用
    details: 完整的应用服务提供标准化医疗业务流程，SpringBoot最佳实践，详细的API文档，快速上手部署使用。
  - title: 🎯 医疗领域专业化
    details: 针对互联网医院场景深度定制，提供病历管理、处方管理、订单管理等专业后端组件化，符合医疗行业规范。
---
