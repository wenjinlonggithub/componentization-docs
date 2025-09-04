<script setup>
import MobileContainer from "@lib/container/mobile.vue";
import DoctorCard from "@lib/business/doctor-card/index.vue";
import { doctorItem } from "@lib/business/doctor-card/config";
</script>

<template>
  <MobileContainer>
    <DoctorCard
      :info="doctorItem"
      showChoose />
    <van-divider />
    <DoctorCard
      :info="doctorItem"
      showTag />
    <van-divider />
    <DoctorCard
      :info="doctorItem"
      showService />
    <van-divider />
    <DoctorCard
      :info="doctorItem"
      showChoose
      showTag
      showService />
  </MobileContainer>
</template>
