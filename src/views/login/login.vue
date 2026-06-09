<template>
  <div class="login-container">
    <div class="bg-animation">
      <img src="@/assets/images/earth.gif" alt="地球" class="earth-bg" />
    </div>
    <div class="login-box">
      <div class="login-header">
        <h2>HPCMS+</h2>
        <p class="subtitle">高性能计算资源监控系统</p>
      </div>
      <div class="login-form">
        <div class="form-item">
          <label>用户名</label>
          <div class="input-wrapper">
            <i class="icon-user"></i>
            <input type="text" v-model="username" placeholder="请输入用户名" />
          </div>
        </div>
        <div class="form-item">
          <label>密码</label>
          <div class="input-wrapper">
            <i class="icon-lock"></i>
            <input type="password" v-model="password" placeholder="请输入密码" />
          </div>
        </div>
        <div class="form-item error-msg" v-if="errorMsg">
          {{ errorMsg }}
        </div>
        <div class="form-item">
          <button class="login-btn" @click="handleLogin">登录系统</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'Login',
  setup() {
    const router = useRouter()
    const username = ref('')
    const password = ref('')
    const errorMsg = ref('')

    // 设置默认的用户名和密码
    const DEFAULT_USERNAME = 'admin'
    const DEFAULT_PASSWORD = '123456'

    const handleLogin = () => {
      // 清除之前的错误信息
      errorMsg.value = ''

      // 验证输入是否为空
      if (!username.value) {
        errorMsg.value = '请输入用户名'
        return
      }
      if (!password.value) {
        errorMsg.value = '请输入密码'
        return
      }

      // 验证用户名和密码
      if (username.value === DEFAULT_USERNAME && password.value === DEFAULT_PASSWORD) {
        // 登录成功，存储登录状态到sessionStorage（仅在当前会话有效）
        sessionStorage.setItem('isLoggedIn', 'true')
        // 跳转到首页
        router.push('/')
      } else {
        errorMsg.value = '用户名或密码错误'
      }
    }

    return {
      username,
      password,
      errorMsg,
      handleLogin
    }
  }
})
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: rgb(3, 8, 5);
  position: relative;
  overflow: hidden;
}

.bg-animation {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.earth-bg {
  position: relative;
  width: 900px;
  height: auto;
  opacity: 0.7;
  animation: rotate 120s linear infinite;
  filter: brightness(1.2) drop-shadow(0 0 0 transparent);
  mix-blend-mode: screen;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.login-box {
  width: 400px;
  padding: 40px;
  background-color: rgba(13, 28, 51, 0.8);
  border-radius: 8px;
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(79, 134, 198, 0.2);
  position: relative;
  z-index: 2;
  backdrop-filter: blur(10px);
}

.login-header {
  margin-bottom: 30px;
  text-align: center;
}

.login-header h2 {
  color: #4f86c6;
  font-weight: 600;
  font-size: 28px;
  text-shadow: 0 0 10px rgba(79, 134, 198, 0.5);
  letter-spacing: 1px;
  margin-bottom: 5px;
}

.subtitle {
  color: #a0c3e8;
  font-size: 14px;
  margin-top: 5px;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #b8d3f2;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.icon-user, .icon-lock {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  z-index: 1;
}

.icon-user::before {
  content: "👤";
}

.icon-lock::before {
  content: "🔒";
}

.form-item input {
  width: 100%;
  height: 44px;
  padding: 0 15px 0 35px;
  border: 1px solid #2c4c7c;
  border-radius: 4px;
  outline: none;
  transition: all 0.3s;
  background-color: rgba(16, 33, 60, 0.6);
  color: #ffffff;
}

.form-item input:focus {
  border-color: #4f86c6;
  box-shadow: 0 0 8px rgba(79, 134, 198, 0.4);
}

.login-btn {
  width: 100%;
  height: 44px;
  background-color: #1e5799;
  background-image: linear-gradient(to right, #1e5799, #2989d8);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: all 0.3s;
  letter-spacing: 1px;
}

.login-btn:hover {
  background-image: linear-gradient(to right, #2989d8, #1e5799);
  box-shadow: 0 0 15px rgba(79, 134, 198, 0.6);
  transform: translateY(-2px);
}

.error-msg {
  color: #ff6b6b;
  font-size: 14px;
  text-align: center;
  padding: 5px 0;
}

@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-20px);
  }
  100% {
    transform: translateY(0px);
  }
}
</style> 