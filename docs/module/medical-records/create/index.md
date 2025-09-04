# 创建病历

用于医生给患者开病历

## 引入

```js
import MedicalRecordsCreate from "@lib/module/medical-records/template/create/index.vue";
```

## UI 展示

<preview path="./demo.vue" ></preview>

## 类型定义

```ts
interface PatientInfo {
  patientName: string;
  patientSex: number | string;
  patientAge: number;
}

interface Fields {
  chiefComplained: string | undefined;
  presentHistory: string | undefined;
  ownIllHistory: string | undefined;
  allergyHistory: string | undefined;
  diagnoseId: number | undefined;
  diagnose: string | undefined;
  hzId?: number | undefined;
  hz?: string | undefined;
  suggest: string | undefined;
}

interface DiagnosisItem {
  id: number;
  name: string;
}
interface DiseaseItem {
  id: number;
  name: string;
}
interface SymptomItem {
  id: number;
  name: string;
}
```

## API

| 参数           |      说明      |    类型     |  默认值   |
| -------------- | :------------: | :---------: | :-------: |
| v-model:active | 中西医病历选择 |   string    | ‘1’ / ‘2’ |
| patientInfo    |  患者展示信息  | PatientInfo |    {}     |

## Events

| 事件名                 |     说明     |      回调参数      |
| ---------------------- | :----------: | :----------------: |
| stage                  |     暂存     |   fields:Fields    |
| submit                 |     提交     |   fields:Fields    |
| select-diagnosis       |   选择诊断   | item:DiagnosisItem |
| select-disease         |   选择病名   |  item:DiseaseItem  |
| select-medical-history | 选择既往病史 |    text:string     |
| select-symptom         |   选择症候   |  item:SymptomItem  |

## 方法

通过 ref 可以获取到 病历组件 实例并调用实例方法

| 方法名     |       说明       |            参数            | 返回值 |
| ---------- | :--------------: | :------------------------: | :----: |
| setField   |    设置表单项    | name: string,value: string |   -    |
| setLoading | 设置按钮加载状态 |       bool: boolean        |   -    |
