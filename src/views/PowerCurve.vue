<template>
  <div class="trend-container" id="sto-curve"></div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'PowerCurve',
  mounted() {
    this.initChart();
  },
  methods: {
    initChart() {
      const num = 30; // 总数据点数
      const maxLabels = 7; // 横坐标显示的最多标签数

      // 设备群组列表及其用电量范围
      const deviceGroups = [
        { name: 'sys22', range: [60, 80] },
        { name: 'sys23', range: [40, 60] },
        { name: 'sys22', range: [30, 40] },
        { name: 'grp20', range: [20, 30] },
        { name: 'grp19', range: [10, 30] }
      ];

      const allSeriesNames = deviceGroups.map(item => item.name).concat('总量');

      const getRecentMinutes = (num) => {
        const now = new Date();
        return Array.from({ length: num }, (_, i) => {
          const date = new Date(now.getTime() - (num - i) * 60 * 1000);
          return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
        });
      };

      const xdata = getRecentMinutes(num);

      const option = {
        title: { text: '用电量/A', textStyle: { color: 'white', fontSize: 16 } },
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
        legend: { textStyle: { color: 'white' }, top: '5%', right: '5%' },
        xAxis: {
          type: 'category',
          data: xdata,
          axisLabel: {
            color: 'white',
            interval: (index) => index % Math.ceil(xdata.length / maxLabels) === 0
          }
        },
        yAxis: { type: 'value', min: 0, max: 110, axisLabel: { color: 'white' } },
        grid: { top: '20%', bottom: '13%', left: '7%', right: '5%' },
        series: deviceGroups.map(group => ({
          name: group.name,
          type: 'line',
          smooth: true,
          showSymbol: false,
          areaStyle: { opacity: 0.2 },
          data: new Array(num).fill(0) // 初始化为0
        })).concat({
          name: '总量',
          type: 'line',
          smooth: true,
          showSymbol: false,
          areaStyle: { opacity: 0.3 },
          data: new Array(num).fill(0)
        })
      };

      const myChart = echarts.init(document.getElementById('sto-curve'));
      myChart.setOption(option);

      const updateData = () => {
        const groupValues = deviceGroups.map((group, index) => {
          const lastValue = option.series[index].data[option.series[index].data.length - 1] || (group.range[0] + group.range[1]) / 2;
          let change = (Math.random() * 2 + 2) * (Math.random() > 0.5 ? 1 : -1);
          let newValue = Math.max(group.range[0], Math.min(group.range[1], lastValue + change));
          return parseFloat(newValue.toFixed(2));
        });

        const totalValue = groupValues.reduce((sum, val) => sum + val, 0);

        option.series.forEach((seriesItem, index) => {
          const newValue = index < groupValues.length ? groupValues[index] : totalValue;
          seriesItem.data = [...seriesItem.data.slice(1), newValue];
        });

        const maxValue = Math.max(...option.series.flatMap(seriesItem => seriesItem.data)) + 10;
        option.yAxis.max = maxValue;
        option.xAxis.data = getRecentMinutes(num);
        myChart.setOption(option);
        setTimeout(updateData, 180000);
      };

      updateData();
    }
  }
}
</script>

<style scoped>
.trend-container {
  width: 100%;
  height: 210px; /* 固定的容器高度 */
  padding-top: 0px;
  margin-left: 5px;
}
</style>
