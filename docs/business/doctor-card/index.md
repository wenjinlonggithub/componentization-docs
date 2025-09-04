# DoctorCard 医生卡片

医生卡片，用于展示医生信息

## 引入

```js
import DoctorCard from "@lib/business/doctor-card/index.vue";
```

## UI 展示

<preview path="./demo.vue" ></preview>

## API

| 参数        |         说明         |  类型   |   默认值   |
| ----------- | :------------------: | :-----: | :--------: |
| info        |       医生信息       | object  | DoctorInfo |
| showChoose  |   是否展示选择按钮   | boolean |   false    |
| showTag     | 是否展示复诊次数标签 | boolean |   false    |
| showService |     是否展示服务     | boolean |   false    |

## Events

| 事件名 |   说明   |     回调参数     |
| ------ | :------: | :--------------: |
| choose | 选择按钮 | info: DoctorInfo |
