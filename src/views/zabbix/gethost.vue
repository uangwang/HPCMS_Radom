<template>
  <div>
    <h1>主机数量：{{ hostCount }}</h1>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: "gethost",
  data() {
    return {
      hostCount: 0,
    };
  },
  created() {
    this.fetchHostCount();
  },
  methods: {
    async fetchHostCount() {
      try {
        // Step 1: 获取认证令牌
        const authResponse = await axios.post('http://192.168.75.129/zabbix/api_jsonrpc.php', {
          jsonrpc: '2.0',
          method: 'user.login',
          params: {
            user: 'Admin',
            password: 'zabbix'
          },
          id: 1,
          auth: null
        });

        const authToken = authResponse.data.result;

        // Step 2: 获取主机数量
        const hostResponse = await axios.post('http://192.168.75.129/zabbix/api_jsonrpc.php', {
          jsonrpc: '2.0',
          method: 'host.get',
          params: {
            output: ['hostid']
          },
          id: 2,
          auth: authToken
        });

        this.hostCount = hostResponse.data.result.length;
      } catch (error) {
        console.error('获取主机数量失败：', error);
      }
    }
  }
};
</script>

<style scoped>
/* 你的样式 */
</style>

