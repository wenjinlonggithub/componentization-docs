<script setup>
import { ref } from "vue";
import { showDialog } from "vant";

import { useFetch } from "@lib/hooks/fetch";
import MobileContainer from "@lib/container/mobile.vue";
import SelectSymptom from "@lib/business/select/symptom/index.vue";

const fetch = useFetch();

const keyword = ref();
const load = async (pageNo, pageSize) => {
  if (!keyword.value) {
    return [[], undefined];
  }
  const [r, e] = await fetch("get", "/common-api/rp-api/md/icd", {
    pageNo,
    pageSize,
    value: keyword.value,
    icdType: 4,
  });
  return [r?.data ?? [], e];
};

const handlerClickItem = (item, index) => {
  showDialog({ message: `点击了第${index}个Item` });
};
</script>

<template>
  <MobileContainer>
    <SelectSymptom
      v-model:keyword="keyword"
      :load="load"
      @click-item="handlerClickItem" />
  </MobileContainer>
</template>
