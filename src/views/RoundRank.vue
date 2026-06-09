<template>
  <div class="container">
    <div class="scroll-board-wrapper">
      <dv-scroll-board :config="config" :key="configKey" />
    </div>
  </div>
</template>

<script>
// 不再需要导入 getGetRankInfoData
// import { getGetRankInfoData } from '@/utils/rotation_table_info';

export default {
  data() {
    return {
      // 用于存储当前的数据状态，方便增量更新（虽然本例中每次都重新生成）
      currentData: [],
      configKey: 0, // 用于强制刷新 dv-scroll-board
      config: {
        header: ['盘符', '用户', '空间占用'],
        data: [], // 初始为空，由方法填充
        index: true, // 显示行号
        // 调整列宽：[行号, 盘符, 用户, 空间占用] - 总和应小于容器宽度316px
        columnWidth: [50, 85, 75, 95],
        // 调整对齐：[行号, 盘符, 用户, 空间占用] - 将空间占用列右对齐
        align: ['center', 'center', 'center', 'right'],
        rowNum: 6, // 显示行数
        hoverPause: true, // 鼠标悬停时暂停滚动
        waitTime: 5000, // 滚动间隔时间 (ms)
        oddRowBGC: '#102A4B', // 奇数行背景色
        evenRowBGC: '#0E223F', // 偶数行背景色
        headerBGC: '#1f4d8b', // 表头背景色
      },
      intervalId: null,
      // 预定义的英文用户名列表
      userNames: ['Alice', 'Bob', 'Charlie', 'David', 'Eve', 'Frank', 'Grace', 'Heidi', 'Ivan', 'Judy', 'Kevin', 'Linda'],
    };
  },
  created() {
    // 组件创建时首次生成数据
    this.generateRandomData(true); // true 表示是首次生成
    this.updateConfig(); // 更新配置
  },
  mounted() {
    // 每 10 秒更新一次数据
    this.intervalId = setInterval(() => {
      this.generateRandomData(false); // false 表示是更新
      this.updateConfig(); // 更新配置
    }, 180000); // 更新频率设为3分钟
  },
  beforeUnmount() {
    // 组件销毁前清除定时器
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  },
  methods: {
    // 生成或更新随机数据
    generateRandomData(isInitial = false) {
      const newData = [];
      const usedDriveLetters = new Set(); // 确保盘符唯一性

      for (let i = 0; i < this.config.rowNum; i++) {
        let driveLetter;
        // 生成唯一的盘符
        do {
          driveLetter = `ps${Math.floor(Math.random() * 100) + 1}`;
        } while (usedDriveLetters.has(driveLetter));
        usedDriveLetters.add(driveLetter);

        // 随机选择用户名
        const userName = this.userNames[Math.floor(Math.random() * this.userNames.length)];

        let percentage;
        if (isInitial || this.currentData.length <= i) {
          // 首次生成或数据不足时，生成 85% - 97% 的基础值
          percentage = Math.random() * 12 + 85; // 85 到 97
        } else {
          // 更新时，在上一轮数据基础上增减
          const prevPercentage = parseFloat(this.currentData[i][2]) || (Math.random() * 12 + 85);
          const change = (Math.random() * 6) - 3; // -3% 到 +3%
          percentage = prevPercentage + change;
        }

        // 限制百分比在 85% 到 100% 之间
        percentage = Math.max(85, Math.min(100, percentage));

        // 格式化为带一位小数的百分比字符串
        const percentageStr = percentage.toFixed(1) + '%';

        newData.push([driveLetter, userName, percentageStr]);
      }

      // 按空间占用率降序排序
      newData.sort((a, b) => {
        const valA = parseFloat(a[2]) || 0;
        const valB = parseFloat(b[2]) || 0;
        return valB - valA;
      });

      this.currentData = newData; // 保存当前数据状态
    },

    // 更新 dv-scroll-board 的配置
    updateConfig() {
      // 通过创建一个新的 config 对象来触发 DataV 的更新机制
      // 或者仅更新 data 属性，并增加 key 来强制刷新
      this.config = {
        ...this.config, // 保留其他配置
        data: this.currentData // 更新数据部分
      };
      this.configKey += 1; // 更改 key 来强制刷新组件
    }
  }
};
</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  /* background: rgba(0, 0, 0, 0.1); */ /* 可选背景，调试用 */
}

.scroll-board-wrapper {
  width: 314px; /* 容器宽度 */
  height: 480px; /* 容器高度 */
  border-radius: 15px; /* 圆角 */
  overflow: hidden; /* 隐藏超出部分 */
  background: transparent; /* 透明背景 */
  /* backdrop-filter: blur(50px); */ /* 可选的毛玻璃效果 */
}

/* 如果需要更精细的控制，可以尝试针对内部元素添加样式 */
/* 注意：这可能因 DataV 版本而异，需要 F12 检查元素 */
/* .scroll-board-wrapper ::v-deep .dv-scroll-board .rows .row-item .ceil { */
/* 例如: */
/* padding: 0 2px; */ /* 调整单元格内边距 */
/* } */

/* .scroll-board-wrapper ::v-deep .dv-scroll-board .rows .row-item .ceil:last-child { */
/* 例如，单独调整最后一列 */
/* text-align: right !important; */
/* padding-right: 5px; */
/* } */
</style>
