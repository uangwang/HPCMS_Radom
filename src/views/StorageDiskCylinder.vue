<template>
  <div class="storage-grid">
    <div class="storage-container" v-for="(item, index) in storageData" :key="index">
      <div class="title">
        <img src="@/assets/images/subtitle-icon.svg" alt="icon" class="icon">
        <div class="text">存储资源监测 {{ index + 1 }}</div>
      </div>
      <!-- 图表容器，graphic 用于添加图表内的固定文字 -->
      <div :id="'sto-cylinder-' + index" class="chart-container"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'StorageDiskCylinder',
  data() {
    return {
      storageData: [
        { allocation: 0, used: 0, totalStorage: 22.4, hostCount: 0 },
        { allocation: 0, used: 0, totalStorage: 33.3, hostCount: 0 },
        { allocation: 0, used: 0, totalStorage: 31.2, hostCount: 0 },
        { allocation: 0, used: 0, totalStorage: 16.8, hostCount: 0 }
      ],
      // 定义四组不同的颜色
      colorSets: [
        ['#0d8af7', '#00c0ff'], // 蓝色组
        ['#ff3333', '#ff8787'], // 红色组
        ['#158245', '#54d98c'], // 绿色组
        ['#b77d0b', '#ffca28']  // 黄色组
      ]
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.storageData.forEach((_, index) => {
        this.initChart(index);
      });
    });
  },
  methods: {
    // 模拟随机生成百分比数据，范围在0~100之间
    generateRandomData() {
      const total = 100;
      const used = Math.random() * 80;
      const allocation = Math.min(Math.random() * (total - used), total - used);
      return { used: used.toFixed(2), allocation: allocation.toFixed(2) };
    },

    initChart(index) {
      const barWidth = 150;
      const gap = 8;
      const ratio = 0.2;
      const color = this.colorSets[index]; // 使用对应索引的颜色组
      // 固定当前这套资源的总存储容量
      const totalStorage = this.storageData[index].totalStorage;
      const setsMapping = ['2套', '3套', '2套', '1套'];

      // 右侧柱状图标签只显示百分比，不附加 PB 信息
      const createBar = (labelText) => ({
        type: 'bar',
        stack: 'total',
        barWidth: barWidth,
        label: {
          show: true,
          color: '#fff',
          position: ['110%', '50%'],
          formatter: ({ data }) => `${labelText} ${parseFloat(data).toFixed(2)}%`,
          fontSize: 14
        }
      });

      const createEllipse = (color, z) => ({
        type: 'pictorialBar',
        symbolSize: [barWidth, barWidth * ratio],
        symbolOffset: [0, -barWidth * ratio / 2],
        symbolPosition: 'end',
        silent: true,
        color: color,
        z: z
      });

      const makeRadialColor = (color) => ({
        type: 'radial',
        colorStops: [
          { offset: 0, color: color },
          { offset: 0.7, color: color },
          { offset: 1, color: 'rgba(255, 255, 255, 1)' }
        ]
      });

      const makeLinearColor = (color) => ({
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [{ offset: 1, color: color }]
      });

      const option = {
        grid: {
          x: '-30%',
          containLabel: false
        },
        color: color,
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            let type = '';
            if (params.componentIndex === 0) {
              type = '可分配';
            } else if (params.componentIndex === 2) {
              type = '已使用';
            } else {
              return ''; // 对其他系列不显示 tooltip
            }
            // 当前百分比
            const percent = parseFloat(params.data);
            // 计算实际 PB 数量 = 总存储容量 * 百分比 / 100
            const actualPB = (totalStorage * percent / 100).toFixed(2);
            return `${type} ${percent.toFixed(2)}%，磁盘总容量： ${actualPB} PB`;
          }
        },
        xAxis: { type: 'category', show: false, boundaryGap: false },
        yAxis: { type: 'value', show: false },
        series: [
          // 系列 0：可分配数据
          createBar('可分配'),
          { type: 'bar', stack: 'total', color: 'transparent', data: [10] },
          // 系列 2：已使用数据
          createBar('已使用'),
          createEllipse(makeLinearColor(color[0]), 10),
          createEllipse(makeRadialColor(color[0]), 10),
          createEllipse(makeLinearColor(color[1]), 10),
          createEllipse(makeRadialColor(color[1]), 10)
        ],
        // graphic 组件，用于在图表中添加固定的底部文字，设置为蓝色加粗
        graphic: [{
          type: 'text',
          left: 'center',
          bottom: 0,
          style: {
            text: `磁盘总容量： ${totalStorage} PB`,
            fill: '#0d8af7',
            font: 'bold 14px sans-serif'
          }
        },
          {
            type: 'text',
            right: '60%', // 位置靠右
            top: '5%',   // 位置在正上方
            style: {
              text: `存储资源：`,
              fill: '#ffffff', // 文字颜色
              font: 'bold 14px sans-serif'
            }
          },
          {
            type: 'text',
            right: '50%', // 位置靠右
            top: '5%',   // 位置在正上方
            style: {
              text: `${setsMapping[index]}`,
              fill: '#0d8af7', // 文字颜色
              font: 'bold 14px sans-serif'
            }
          }
        ]
      };

      const chartDom = document.getElementById(`sto-cylinder-${index}`);
      if (!chartDom) {
        console.error(`Chart container sto-cylinder-${index} not found`);
        return;
      }
      const myChart = echarts.init(chartDom);

      const updateChart = () => {
        const { used, allocation } = this.generateRandomData();
        this.storageData[index].used = used;
        this.storageData[index].allocation = allocation;
        this.storageData[index].hostCount = Math.floor(Math.random() * 5) + 1;

        // 更新各系列的数据（注意：这里只是示例数据）
        option.series[0].data = [allocation];
        option.series[2].data = [used];
        option.series[3].data = [0];
        option.series[4].data = [allocation];
        option.series[5].data = [parseFloat(allocation) + gap];
        option.series[6].data = [parseFloat(allocation) + gap + parseFloat(used)];

        myChart.setOption(option);
      };

      updateChart();
      setInterval(updateChart, 180000);

      window.addEventListener('resize', () => myChart.resize());
    }
  }
};
</script>

<style scoped>
.storage-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  padding: 0.5rem;
  width: 100%;
  box-sizing: border-box;
  height: 100%;
}

.storage-container {
  color: #fff;
  border-radius: 0.5rem;
  background: transparent;
  box-sizing: border-box;
  max-width: 100%;
}

.title {
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
}

.title .icon {
  height: 12%;
  width: 12%;
  padding: 0.4rem;
}

.chart-container {
  width: 100%;
  height: 180px;
  position: relative;
}
</style>
