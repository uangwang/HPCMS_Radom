<template>
  <div style="color: white">1111111111</div>
  <div>
    <p>网络输入速率: {{ networkRates.netInRate.toFixed(2) }} Mbps</p>
    <p>网络输出速率: {{ networkRates.netOutRate.toFixed(2) }} Mbps</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, reactive, onMounted } from 'vue';
import { fetchNetworkRates } from '@/utils/getzbxnetrateinfo.js'; // 假设此文件中包含获取网络速率的逻辑
import { fetchFirstHostId } from '@/utils/getzbxinfo.js'; // 导入获取第一个主机 ID 的函数

export default defineComponent({
  setup() {
    const networkRates = reactive({ netInRate: 0, netOutRate: 0 });

    onMounted(async () => {
      try {
        const hostId = await fetchFirstHostId(); // 获取第一个主机 ID
        if (hostId) {
          const rates = await fetchNetworkRates(hostId);
          networkRates.netInRate = rates.netInRate;
          networkRates.netOutRate = rates.netOutRate;
        } else {
          console.error('未找到主机 ID');
        }
      } catch (error) {
        console.error('获取网络速率失败：', error);
      }
    });

    return { networkRates };
  }
});
</script>
