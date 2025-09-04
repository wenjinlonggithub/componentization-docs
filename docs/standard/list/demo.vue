<script setup>
import { ref } from "vue";
import MobileContainer from "@lib/container/mobile.vue";
import List from "@lib/standard/list/index.vue";
import DoctorCard from "@lib/business/doctor-card/index.vue";
import { getDoctorList } from "@lib/business/doctor-card/config";

const keyword = ref();
const load = async (pageNo, pageSize) =>
  new Promise((resolve) => {
    setTimeout(() => {
      resolve([getDoctorList(pageSize), undefined]);
    }, 1000);
  });
</script>

<template>
  <h2>默认列表</h2>
  <MobileContainer>
    <List :load="load">
      <template #default="{ item }">
        <DoctorCard :info="item" />
      </template>
    </List>
  </MobileContainer>
  <h2>带搜索栏</h2>
  <MobileContainer>
    <List
      v-model:keyword="keyword"
      showSearch
      :load="load">
      <template #default="{ item }">
        <DoctorCard :info="item" />
      </template>
    </List>
  </MobileContainer>
  <h2>切换页面自动重载</h2>
  <MobileContainer>
    <List
      v-model:keyword="keyword"
      showSearch
      switchRefresh
      :load="load">
      <template #default="{ item }">
        <DoctorCard :info="item" />
      </template>
    </List>
  </MobileContainer>
  <h2>列表带单选</h2>
  <MobileContainer>
    <List
      singleSelete
      :load="load">
      <template #default="{ item }">
        <DoctorCard :info="item" />
      </template>
    </List>
  </MobileContainer>
</template>
