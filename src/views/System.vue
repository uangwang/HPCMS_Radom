<template>
  <div class="centreLeft1">
    <div class="bg-color-black">
      <div class="d-flex pt-2 pl-2">
        <span>
          <i class="iconfont icon-tongji4" />
        </span>
        <div class="d-flex">
          <span class="fs-xl text mx-2" style="font-size: 20px; font-weight: bold; color: white">系统资源检测</span>
          <dv-decoration-3 class="dv-dec-3" />
        </div>
      </div>
      <div class="d-flex jc-center">
        <div class="mainbox">
          <div class="system">
            <div class="sys-body">
              <div class="total-rc">
                <div class="rc-num">计算资源数量</div>
                <div class="num-tai">
                  <span class="num">{{ hostCount }}</span>
                  <span class="tai">台</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 底部数据展示：4个资源信息 -->
      <div class="bottom-data">
        <div
            class="item-box"
            v-for="(item, index) in numberData"
            :key="index"
        >
          <div class="d-flex jc-end">
            <img :src="item.icon" class="icon-img" alt="" />
            <dv-digital-flop class="dv-digital-flop" :config="item.config" />
          </div>
          <p>
            <span>{{ item.text }}</span>
            <span class="colorYellow">(台)</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref, reactive } from 'vue';

export default defineComponent({
  setup() {
    // 固定计算资源总量为521台
    const hostCount = ref(521);

    // 定义响应式的资源统计数据
    const numberData = reactive([
      {
        text: '资源停用',
        icon: require('@/assets/icon/stopuse.png'),
        config: {
          number: [0],
          toFixed: 0,
          content: '{nt}',
          style: { fontSize: 24 },
        },
      },
      {
        text: '资源在用',
        icon: require('@/assets/icon/use.png'),
        config: {
          number: [0],
          toFixed: 0,
          content: '{nt}',
          style: { fontSize: 24 },
        },
      },
      {
        text: '资源报废',
        icon: require('@/assets/icon/baofei.png'),
        config: {
          number: [0],
          toFixed: 0,
          content: '{nt}',
          style: { fontSize: 24 },
        },
      },
      {
        text: '资源维护',
        icon: require('@/assets/icon/maitain.png'),
        config: {
          number: [0],
          toFixed: 0,
          content: '{nt}',
          style: { fontSize: 24 },
        },
      },
    ]);

    let intervalId: number | null = null;

    // 生成随机数据的函数，确保四种状态之和为521，且在用资源>=400，报废资源2-6台
    const fetchData = () => {
      // 随机生成报废资源，2到6台
      const scrapped = Math.floor(Math.random() * 5) + 2;
      // 计算剩余资源
      const remaining = 521 - scrapped;
      // 随机生成停用资源，范围0到min(50, remaining - 400)
      const maxDisabled = Math.min(50, remaining - 400);
      const disabled = Math.floor(Math.random() * (maxDisabled + 1));
      // 随机生成维护资源，范围0到min(50, remaining - 400 - disabled)
      const maxMaintenance = Math.min(50, remaining - 400 - disabled);
      const maintenance = Math.floor(Math.random() * (maxMaintenance + 1));
      // 计算在用资源
      const enabled = 521 - scrapped - disabled - maintenance;

      // 更新numberData
      numberData[0].config.number[0] = disabled;     // 资源停用
      numberData[1].config.number[0] = enabled;      // 资源在用
      numberData[2].config.number[0] = scrapped;     // 资源报废
      numberData[3].config.number[0] = maintenance;  // 资源维护

      // 触发dv-digital-flop组件更新
      numberData.forEach((item) => {
        item.config = { ...item.config };
      });
    };

    // 在组件挂载时初始化数据并设置定时器
    onMounted(() => {
      fetchData();
      intervalId = setInterval(fetchData, 180000); // 每三分钟更新一次
    });

    // 在组件卸载时清除定时器
    onUnmounted(() => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    });

    return { hostCount, numberData };
  },
});
</script>

<style lang="scss" scoped>
$box-width: 300px;
$box-height: 410px;

.centreLeft1 {
  padding: 16px;
  height: $box-height;
  width: $box-width;
  border-radius: 10px;

  .bg-color-black {
    background: none;
    height: $box-height - 30px;
    border-radius: 10px;
  }

  .text {
    color: #c3cbde;
  }

  .dv-dec-3 {
    position: relative;
    width: 100px;
    height: 20px;
    top: -3px;
  }

  .mainbox {
    width: 220px;
    height: 220px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: url("@/assets/images/earth4.gif") no-repeat center;
    background-size: 150%;
    position: relative;
  }

  .rc-num {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-weight: bold;
    font-size: 20px;
    width: 120px;
  }

  .num-tai {
    position: absolute;
    top: 70%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-style: italic;
    font-size: 20px;
  }

  .num {
    color: #c34848;
    font-weight: bold;
    font-size: 30px;
  }

  .bottom-data {
    padding-top: 15px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-around;

    .item-box {
      width: 45%;
      margin-bottom: 8px;
      color: #d3d6dd;
      font-size: 18px;

      .dv-digital-flop {
        font-size: 20px;
        margin-top: -12px;
      }

      .icon-img {
        width: 20px;
        height: 20px;
        margin-right: 10px;
        filter: brightness(0) invert(1);
      }

      .colorYellow {
        color: yellowgreen;
      }

      p {
        text-align: center;
        font-size: 20px;
        margin-top: -5px;
        white-space: nowrap;
      }
    }
  }
}
</style>
