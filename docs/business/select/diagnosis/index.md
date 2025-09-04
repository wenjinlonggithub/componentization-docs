# 选择诊断

用于医生创建病历中选择患者诊断

## 引入

```js
import SelectDiagnosis from "@lib/business/select/diagnosis/index.vue";
```

## UI 展示

<preview path="./demo.vue" ></preview>

## 类型定义

```ts
interface Item {
  id: string | number;
  name: string;
}

function LoadFunc(
  pageNo: number,
  pageSize: number
): [Array<Item>, any | undefined];
```

## API

| 参数            |       说明       |     类型      |  默认值  |
| --------------- | :--------------: | :-----------: | :------: |
| v-model:keyword |    搜索输入值    | number/string |    -     |
| load            | 加载列表数据接口 |   function    | LoadFunc |

## Events

| 事件名     |     说明      | 回调参数  |
| ---------- | :-----------: | :-------: |
| click-item | 选择单个 item | item:Item |
