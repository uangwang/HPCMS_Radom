<template>
  <div class="center">
    <div class="up">
      <img class="centerImg" src="cpu.png" alt="" />
      <dv-percent-pond :config="{ value: cpu.value }" style="width:120px;height:50px;" />
      <img class="centerImg" src="gpu.png" alt="" />
      <dv-percent-pond :config="{ value: gpu.value }" style="width:120px;height:50px;" />
      <img class="centerImg" src="store.png" alt="" />
      <dv-percent-pond :config="{ value: store.value }" style="width:120px;height:50px;" />
    </div>
    <div class="down">
      <div class="ranking bg-color-black">
        <span>
          <i class="iconfont icon-tongji2"></i>
        </span>
        <a href="http://192.168.124.119/zabbix/zabbix.php?action=latest.view&filter_application=&filter_select=cpu&filter_set=1"
           target="_blank">
          <span class="rank-title">CPU利用率排行</span>
        </a>
        <img src="/arrow.png" />
        <dv-scroll-ranking-board class="dv-scr-rank-board" :config="cpuRankingConfig" />
      </div>
      <div class="ranking bg-color-black">
        <span>
          <i class="iconfont icon-tongji2"></i>
        </span>
        <a href="http://192.168.124.119/zabbix/zabbix.php?action=latest.view&filter_application=&filter_select=gpu&filter_set=1"
           target="_blank">
          <span class="rank-title">GPU利用率排行</span>
        </a>
        <img src="/arrow.png" />
        <dv-scroll-ranking-board class="dv-scr-rank-board" :config="gpuRankingConfig" />
      </div>
      <div class="ranking bg-color-black">
        <span>
          <i class="iconfont icon-tongji2"></i>
        </span>
        <a href="http://192.168.124.119/zabbix/zabbix.php?action=latest.view&filter_application=&filter_select=memory&filter_set=1"
           target="_blank">
          <span class="rank-title">内存利用率排行</span>
        </a>
        <img src="/arrow.png" />
        <dv-scroll-ranking-board class="dv-scr-rank-board" :config="storeRankingConfig" />
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, reactive, onMounted, onUnmounted, ref, computed } from 'vue';

export default defineComponent({
  setup() {
    const cpu = reactive({ value: 0 });
    const gpu = reactive({ value: 0 });
    const store = reactive({ value: 0 });

    const cpuDataRef = ref([]);
    const memoryDataRef = ref([]);
    const gpuDataRef = ref([]);

    const cpuRankingConfig = computed(() => ({
      data: cpuDataRef.value,
      unit: '%',
      duration: 3000, // 滚动时间
      percent: true,
      rowNum: 5, // 可见条数
      waitTime: 3000, // 下一次滚动等待时间
    }));

    const gpuRankingConfig = computed(() => ({
      data: gpuDataRef.value,
      unit: '%',
      duration: 3000,
      rowNum: 5,
      waitTime: 3000,
    }));

    const storeRankingConfig = computed(() => ({
      data: memoryDataRef.value,
      unit: '%',
      duration: 3000,
      rowNum: 5,
      waitTime: 3000,
    }));

    let intervalId;

    // 随机生成指定数量的设备数据，type 用于生成设备号前缀
    const generateRandomData = (deviceCount, type) => {
      const data = {};
      for (let i = 0; i < deviceCount; i++) {
        const deviceNum = (i + 1).toString().padStart(3, '0');
        const deviceName = `${type}-${deviceNum}`;
        // 随机生成10~90之间的小数，保留两位小数
        const value = (Math.random() * 80 + 10).toFixed(2);
        if (type === 'MEM') {
          data[deviceName] = value;
        } else {
          data[deviceName] = { averageUtilization: value };
        }
      }
      return data;
    };

    const updateData = async () => {
      try {
        // 使用随机数据代替真实数据
        const cpuInfo = generateRandomData(5, 'CPU');
        const memoryInfo = generateRandomData(5, 'MEM');
        const gpuInfo = generateRandomData(5, 'GPU');

        // 更新数据
        cpuDataRef.value = Object.entries(cpuInfo).map(([group, info]) => ({
          name: group,
          value: parseFloat(info.averageUtilization) || 0
        }));

        memoryDataRef.value = Object.entries(memoryInfo).map(([group, utilization]) => ({
          name: group,
          value: parseFloat(utilization) || 0
        }));

        gpuDataRef.value = Object.entries(gpuInfo).map(([group, info]) => ({
          name: group,
          value: parseFloat(info.averageUtilization) || 0
        }));

        // 更新显示值（计算平均值）
        cpu.value = Math.round(cpuDataRef.value.reduce((a, b) => a + b.value, 0) / cpuDataRef.value.length);
        store.value = Math.round(memoryDataRef.value.reduce((a, b) => a + b.value, 0) / memoryDataRef.value.length);
        gpu.value = Math.round(gpuDataRef.value.reduce((a, b) => a + b.value, 0) / gpuDataRef.value.length);
      } catch (error) {
        console.error('更新数据时出错:', error);
      }
    };

    onMounted(async () => {
      await updateData();  // 初始化时更新数据
      intervalId = setInterval(updateData, 180000);  // 每三分钟更新一次
    });

    onUnmounted(() => {
      clearInterval(intervalId);  // 组件卸载时清除定时器
    });

    return {
      cpu,
      gpu,
      store,
      cpuRankingConfig,
      gpuRankingConfig,
      storeRankingConfig
    };
  }
});
</script>

<style lang="scss" scoped>
.center {
  width: 100%;
  display: flex;
  flex-direction: column;
  .up {
    width: 100%;
    margin-top: 20px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;
    .centerImg {
      width: 8%;
      height: 8%;
    }
  }
  .down {
    padding: 6px 4px;
    padding-top: 30px;
    width: 100%;
    display: flex;
    height: 255px;
    justify-content: space-between;
    .bg-color-black { // 除了顶部icon的整体框
      border-radius: 5px;
      background: none;
      img {
        margin-left: 5px;
        width: 10%;
        height: 10%;
      }
    }
    .rank-title { // 小标题字体大小
      margin-left: 10px;
      color: white;
      font-size: 17px;
    }
    .ranking { // 排行榜框 大范围但不包含文字
      margin-top: -20px;
      padding: 10px;
      width: 30%;
      .dv-scr-rank-board { // 排行榜条条整体
        height: 250px;
        margin-top: 15px;
      }
    }
  }
}
</style>
