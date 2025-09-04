<script setup>
import MobileContainer from "@lib/container/mobile.vue";
import FbButton from "@lib/atomic/bottom-button/index.vue";
</script>

<template>
  <h2>默认样式</h2>
  <MobileContainer>
    <FbButton
      type="primary"
      block
      round
      text="提交" />
  </MobileContainer>
  <h2>自定义按钮</h2>
  <MobileContainer>
    <FbButton>
      <div class="btn-contain">
        <van-button
          class="stage"
          plain
          block
          round
          type="primary"
          >临时保存</van-button
        >
        <van-button
          class="submit"
          block
          round
          type="primary"
          >病历签名</van-button
        >
      </div>
    </FbButton>
  </MobileContainer>
</template>

<style lang="less" scoped>
.btn-contain {
  display: flex;
  flex-direction: row;
  align-items: center;
  .stage {
    flex: 2;
  }
  .submit {
    flex: 3;
    margin-left: 30px;
  }
}
</style>
