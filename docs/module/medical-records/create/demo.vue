<script setup>
import { ref } from "vue";
import { showDialog } from "vant";

import MobileContainer from "@lib/container/mobile.vue";
import MedicalRecordsCreate from "@lib/module/medical-records/template/create/index.vue";

const baseRef = ref();
const active = ref();
const patientInfo = ref({
  patientName: "测试姓名",
  patientSex: "测试性别",
  patientAge: "测试年龄",
});
const handlerStage = () => {
  showDialog({ message: "点击缓存" });
};
const handlerSubmit = () => {
  showDialog({ message: "点击提交" });
};
const handlerSelectDiagnosis = () => {
  showDialog({ message: "选择诊断" });
};
const handlerSelectDisease = () => {
  showDialog({ message: "选择病名" });
};
const handlerSelectMedicalHistory = () => {
  showDialog({ message: "选择既往病史" });
};
const handlerSelectSymptom = () => {
  showDialog({ message: "选择症候" });
};
</script>

<template>
  <MobileContainer>
    <MedicalRecordsCreate
      ref="baseRef"
      v-model:active="active"
      :patientInfo="patientInfo"
      @stage="handlerStage"
      @submit="handlerSubmit"
      @select-diagnosis="handlerSelectDiagnosis"
      @select-disease="handlerSelectDisease"
      @select-medical-history="handlerSelectMedicalHistory"
      @select-symptom="handlerSelectSymptom" />
  </MobileContainer>
</template>
