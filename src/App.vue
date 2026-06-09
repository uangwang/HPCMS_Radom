<template>
  <div class="app">
    <div class="logout-btn" v-if="isLoggedIn" @click="handleLogout">退出登录</div>
    <router-view />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  setup() {
    const isLoggedIn = ref(false)
    const router = useRouter()

    // 检查登录状态
    const checkLoginStatus = () => {
      isLoggedIn.value = sessionStorage.getItem('isLoggedIn') === 'true'
    }

    // 初始化时检查登录状态
    onMounted(() => {
      checkLoginStatus()
    })

    // 登出处理
    const handleLogout = () => {
      sessionStorage.removeItem('isLoggedIn')
      router.push('/login')
    }

    // 监听路由变化，更新登录状态
    watch(() => router.currentRoute.value.path, () => {
      checkLoginStatus()
    })

    return {
      isLoggedIn,
      handleLogout
    }
  }
})
</script>

<style lang="scss" scoped>
.app {
  width: 100vw;
  height: 100vh;
  background-color: #020308;
  overflow: hidden;
  position: relative;
}

.logout-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 6px 15px;
  background-color: rgba(79, 134, 198, 0.2);
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  z-index: 1000;
  font-size: 14px;
  transition: all 0.3s;
  border: 1px solid rgba(79, 134, 198, 0.4);

  &:hover {
    background-color: rgba(79, 134, 198, 0.4);
  }
}
</style>
