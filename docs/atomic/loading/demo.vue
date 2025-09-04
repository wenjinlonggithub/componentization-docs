<script setup>
import MobileContainer from "@lib/container/mobile.vue";
import Loading from "@lib/atomic/loading/index.vue";
</script>

<template>
  <MobileContainer>
    <Loading loading />
    <Loading
      loading
      loadingText="哈哈，测试一下" />
    <Loading error />
    <Loading finish />
    <Loading
      finish
      finishText="哈哈，测试一下" />
  </MobileContainer>
</template>
