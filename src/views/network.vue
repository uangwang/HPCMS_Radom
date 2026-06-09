<template>
  <div class="network-container">
    <div class="network">
      <div class="subtitle">
        <img src="@/assets/images/subtitle-icon.svg" alt="icon" class="icon">
        <div style="font-weight: bold">网络资源监测</div>
      </div>
      <div class="net-body">
        <div class="net-switch">
          <div class="switch-inner-box">
            <img src="@/assets/images/switch.png" alt="交换机">
            <div class="switch-info">
              <span class="status-dot normal"></span>
              <div class="switch-num">正常 {{ normalHostCount }} 台</div>
              <span class="status-dot warning"></span>
              <div class="switch-num">停用 {{ warningHostCount }} 台</div>
            </div>
          </div>
        </div>
        <div class="net-table">
          <table id="net-speed-table" style="color: #b0ffd6;">
            <tr>
              <td class="slash">
                <span class="time-label">周期</span>
                <span class="rate-label">速率</span>
              </td>
              <td>上行均值</td>
              <td>下行均值</td>
            </tr>
            <tr style="color:#28f8ff">
              <td>24时</td>
              <td>{{ day_outbound }} Gbps</td>
              <td>{{ day_inbound }} Gbps</td>
            </tr>
            <tr style="color: #49d380">
              <td>7日</td>
              <td>{{ week_outbound }} Gbps</td>
              <td>{{ week_inbound }} Gbps</td>
            </tr>
            <tr style="color: #db9e3f">
              <td>30日</td>
              <td>{{ month_outbound }} Gbps</td>
              <td>{{ month_inbound }} Gbps</td>
            </tr>
          </table>
        </div>
        <div class="net-trend" id="net-trend"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "NetWork",
  data() {
    return {
      // 模拟交换机设备数量（这里设备号采用 SW-001 等形式，但界面只显示数量）
      normalHostCount: 0,
      warningHostCount: 0,
      day_inbound: 0,
      day_outbound: 0,
      week_inbound: 0,
      week_outbound: 0,
      month_inbound: 0,
      month_outbound: 0,
      hostList: [] // 可用于扩展展示各设备信息
    };
  },
  mounted() {
    this.updateNetSpeedTable();
    this.updateHostCount();
    this.startFetchInterval();
  },
  beforeDestroy() {
    this.stopFetchInterval();
  },
  methods: {
    // 生成一个指定范围内的随机整数
    getRandomInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },
    // 生成一个指定范围内的随机浮点数，保留两位小数
    getRandomFloat(min, max) {
      return (Math.random() * (max - min) + min).toFixed(2);
    },
    // 模拟获取主机状态数据，同时生成一些合理的设备号（如 SW-001、SW-002...）
    async updateHostCount() {
      try {
        // 模拟生成10到20台正常设备，以及0到5台停用设备
        const normalCount = this.getRandomInt(10, 20);
        const warningCount = this.getRandomInt(0, 5);
        this.normalHostCount = normalCount;
        this.warningHostCount = warningCount;

        // 如果需要生成设备号列表，可按如下示例构造：
        const hosts = [];
        for (let i = 0; i < normalCount; i++) {
          const num = (i + 1).toString().padStart(3, '0');
          hosts.push({ id: `SW-${num}`, status: 'normal' });
        }
        for (let i = 0; i < warningCount; i++) {
          const num = (i + 1 + normalCount).toString().padStart(3, '0');
          hosts.push({ id: `SW-${num}`, status: 'warning' });
        }
        this.hostList = hosts;
      } catch (error) {
        console.error('更新主机数量失败：', error);
      }
    },
    // 模拟获取网络速率数据
    async updateNetSpeedTable() {
      const update = async () => {
        try {
          // 随机生成24时、7日、30日上行和下行速率（单位：Gbps），取值范围例如：0.5 ~ 10
          this.day_outbound = this.getRandomFloat(0.5, 10);
          this.day_inbound = this.getRandomFloat(0.5, 10);
          this.week_outbound = this.getRandomFloat(0.5, 10);
          this.week_inbound = this.getRandomFloat(0.5, 10);
          this.month_outbound = this.getRandomFloat(0.5, 10);
          this.month_inbound = this.getRandomFloat(0.5, 10);
        } catch (error) {
          console.error('获取网络速率失败:', error);
        }
        setTimeout(update, 180000); // 每三分钟更新一次数据
      };
      update();
    },
    startFetchInterval() {
      // 每5秒调用一次updateHostCount
      this.fetchInterval = setInterval(this.updateHostCount, 180000);
    },
    stopFetchInterval() {
      clearInterval(this.fetchInterval);
    }
  }
}
</script>

<style scoped>
.network-container {
}

.network {
  color: #fff;
  padding: 1rem;
  border-radius: 0.5rem;
}

.subtitle {
  height: 20%;
  display: flex;
  align-items: center;
}

.subtitle img.icon {
  height: 15%;
  width: 15%;
  padding: 0.1rem;
}

.subtitle div {
  font-size: 1.5rem;
  line-height: 1rem;
  padding: 0 0.2rem;
}

.net-body {
  height: 100%;
}

.net-switch {
  margin-top: 1.5rem;
  height: 20%;
  display: flex;
  align-items: center;
}

.switch-inner-box {
  display: flex;
  align-items: center;
  width: 100%;
}

.switch-inner-box img {
  height: 30%;
  width: 30%;
}

.switch-info {
  padding-left: 10px;
  display: flex;
  flex-direction: row;
  align-items: center; /* 垂直居中对齐 */
  flex-wrap: nowrap; /* 防止换行 */
  gap: 1rem; /* 控制间距 */
}


.switch-info span {
  margin-top: 5px;
  margin-left: 5px;
}

.switch-num {
  font-size: 1rem;
  white-space: nowrap; /* 确保文本不会换行 */
  margin-right: 0.5rem; /* 减少右边距，防止溢出 */
}


.status-dot {
  flex-shrink: 0; /* 防止圆点被挤压变形 */
  width: 0.6rem; /* 稍微加大圆点，提升视觉效果 */
  height: 0.6rem;
  border-radius: 50%;
  margin-right: 0.2rem; /* 缩小右侧间距 */
}


.status-dot.normal {
  background-color: green;
}

.status-dot.warning {
  background-color: red;
}

.net-table {
  margin-top: 1rem;
  height: 250px;
  padding: 0.1em;
  font-size: 1rem;
}

.net-table table {
  width: 100%;
  height: 100%;
  border-collapse: collapse;
  border: 2px solid rgba(100, 100, 100, 1);
  color: #fff;
  text-align: center;
}

.net-table table th,
.net-table table td {
  border: 2px solid #4a6b86;
  text-align: center;
  padding: 1rem;
}

.slash {
  position: relative;
  width: 100px;
  height: 50px;
  background-color: transparent;
}

.slash::before {
  content: '';
  display: block;
  width: 115px; /* 线的长度 */
  height: 1px; /* 线的厚度 */
  background-color: #4a6b86; /* 线的颜色 */
  position: absolute;
  top: 50%; /* 将线放在容器的垂直中心 */
  left: 50%; /* 将线放在容器的水平中心 */
  transform: translate(-50%, -50%) rotate(27deg); /* 垂直和水平居中并旋转45度 */
}

.time-label, .rate-label {
  position: absolute;
  color: #a6d5ea;
}

.time-label {
  left: 6px;
  bottom: 4px;
}

.rate-label {
  right: 6px;
  top: 4px;
}

.net-trend {
  height: 50%;
}
</style>
