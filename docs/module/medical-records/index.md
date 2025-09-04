# MedicalRecords 病例模块

病例模块,用于医生开病例,病历订单详情

## 引入

在项目路由中直接引入对应的配置文件即可

```js
import getRouter from "@lib/module/medical-records/router/index.js";
const { process, order, entry } = getRouter();

// process流程相关路由
// order订单相关路由
// entry入口路径
```

## 包含页面

[创建病历](./create/index.md)<br>
[订单详情](./detail/index.md)<br>

## 包含业务组件

[选择既往病史](../../business/select/medical-history/index.md)<br>
[选择诊断](../../business/select/diagnosis/index.md)<br>
[选择症候](../../business/select/symptom/index.md)<br>
[选择病名](../../business/select/disease/index.md)<br>
