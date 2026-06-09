<template>
  <div class="trend-container" ref="netTrend"></div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'NetTrend',
  data() {
    return {
      inboundData: [],
      outboundData: [],
      xdata: [],
      updateInterval: 180000 // 三分钟更新一次
    };
  },
  mounted() {
    console.log(this.$refs.netTrend);
    this.initChart();
    this.updateDataAndChart();
  },
  methods: {
    generateRandomTraffic() {
      return (Math.random() * 10).toFixed(2); // 生成 0-10 Gbps 的随机值
    },
    updateDataAndChart() {
      try {
        const totalInbound = this.generateRandomTraffic();
        const totalOutbound = this.generateRandomTraffic();
        const now = new Date();
        const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

        if (this.xdata.length >= 30) {
          this.inboundData.shift();
          this.outboundData.shift();
          this.xdata.shift();
        }

        this.inboundData.push(parseFloat(totalInbound));
        this.outboundData.push(parseFloat(totalOutbound));
        this.xdata.push(time);

        const maxY = Math.max(...this.inboundData, ...this.outboundData) + 5;

        this.myChart.setOption({
          xAxis: { data: this.xdata },
          series: [
            { data: this.inboundData },
            { data: this.outboundData }
          ],
          yAxis: { max: maxY.toFixed(0) }
        });
      } catch (error) {
        console.error('更新网络流量数据时出错:', error);
      } finally {
        setTimeout(this.updateDataAndChart, this.updateInterval);
      }
    },
    initChart() {
      const color = ['#80FFA5', '#00DDFF'];
      const option = {
        title: {
          text: '交换机进出口流量趋势/Gbps',
          textStyle: { color: 'white', fontSize: 16 }
        },
        legend: {
          right: 20,
          textStyle: { color: 'white', fontSize: 14 },
          icon: 'roundRect',
          itemWidth: 25,
          itemHeight: 14
        },
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
        color: color,
        grid: { top: '20%', bottom: '13%', left: '7%', right: '5%' },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.xdata,
          axisLabel: { color: 'white' }
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 10,
          splitLine: { lineStyle: { opacity: 0.5 } },
          axisLabel: { color: 'white' }
        },
        series: [
          {
            name: '入口速率',
            type: 'line',
            smooth: true,
            showSymbol: false,
            label: {
              show: true,
              position: 'top',
              color: 'white',
              padding: [4, 4, 0, 4],
              backgroundColor: color[0],
              borderColor: color[0],
              borderRadius: 3,
              borderWidth: 2
            },
            areaStyle: { opacity: 0.2 },
            data: this.inboundData
          },
          {
            name: '出口速率',
            type: 'line',
            smooth: true,
            showSymbol: false,
            label: {
              show: true,
              position: 'top',
              color: 'white',
              padding: [4, 4, 0, 4],
              backgroundColor: color[1],
              borderColor: color[1],
              borderRadius: 3,
              borderWidth: 2
            },
            areaStyle: { opacity: 0.2 },
            data: this.outboundData
          }
        ]
      };
      this.myChart = echarts.init(this.$refs.netTrend);
      this.myChart.setOption(option);
    }
  }
}
</script>

<style scoped>
.trend-container {
  width: 100%;
  height: 205px;
  padding-top: 5px;
  margin-left: 5px;
}
</style>
