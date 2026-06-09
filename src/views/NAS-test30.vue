<template>
  <div class="chart-container">
    <div id="storage-chart2" class="chart"></div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import * as echarts from 'echarts';
import { getItemsDataForAllHosts } from '@/utils/getInfoForNAS_month.js';

export default defineComponent({
  name: 'NasStorageChart30',
  data() {
    return {
      chartData: [] as { [key: string]: string }[],
      chartInstance: null as echarts.ECharts | null,
      baseColor: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(37,237,259, 1)' },
        { offset: 0.5, color: 'rgba(0,100,259, 0.5)' },
        { offset: 1, color: 'darkblue' }
      ]),
      alertColor: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(255, 63, 5, 1.0)' },
        { offset: 0.5, color: 'rgba(255, 97, 83, 0.5)' },
        { offset: 1, color: 'darkred' }
      ]),
      centerOffsets: [
        ['52%', '31%'],['23%', '45%'],['78%', '49%'], // 六个位置泡泡球
        ['48%', '62%'],['20%', '77%'],['78%', '80%']
      ],
      updateInterval: null as number | null,
      fixedRadius: 10 // 固定气泡的最小半径百分比
    };
  },
  async mounted() {
    await this.fetchData();
    this.initChart();
    this.startAutoUpdate();
    this.startPulsatingEffect();
  },
  beforeUnmount() {
    this.stopAutoUpdate();
  },
  methods: {
    async fetchData() {
      const data = await getItemsDataForAllHosts();
      this.chartData = data
          .sort((a, b) => {
            const valueA = parseFloat(Object.values(a)[0] as string);
            const valueB = parseFloat(Object.values(b)[0] as string);
            return valueB - valueA;
          })
          .slice(0, 6);
    },

    initChart() {
      const SolidBubble = (value: number, color: echarts.graphic.LinearGradient, index: number) => ({
        type: 'pie',
        radius: `${this.fixedRadius + value * 20}%`,
        center: this.centerOffsets[index] || ['50%', '50%'],
        data: [{ value, name: Object.keys(this.chartData[index])[0] }],
        label: {
          normal: {
            formatter: () => {
              const percent = `${(value * 100).toFixed(0)}%`;
              const key = Object.keys(this.chartData[index])[0];
              return `{a|${percent}}\n{b|${key}}`;
            },
            rich: {
              a: { fontSize: 20, fontWeight: 'bold', color: 'white' },
              b: { fontSize: 14, lineHeight: 20, color: 'white' }
            },
            position: 'center'
          }
        },
        itemStyle: {
          color: color,
          shadowBlur: 30,
          shadowColor: 'rgba(0, 255, 255, 0.8)', // 发光效果
          borderColor: 'rgba(255, 255, 255, 0.2)', // 边框颜色变暗
          borderWidth: 3
        },
        animationType: 'scale',
        animationEasing: 'elasticOut',
        animationDelay: (idx: number) => idx * 100,
        emphasis: {
          scale: true,
          scaleSize: 10
        }
      });

      const option: echarts.EChartsOption = {
        series: this.chartData.map((item, index) => {
          const key = Object.keys(item)[0];
          const value = parseFloat(item[key]) / 100;
          const color = value >= 0.95 ? this.alertColor : this.baseColor;
          return SolidBubble(value, color, index);
        }),
        title: {
          text: 'NAS存储利用率月峰值 Top6',
          left: 'center',
          top: '10%',
          textStyle: { color: '#fff', fontSize: 20 }// 标题字体大小
        },
        graphic:[{
          type:'rect',
          left:'center',
          top:'10%',
          shape:{width:250,height:30},//根据标题的大小调整此处
          invisible:true,
          onclick:() => {
            window.open( 'http://192.168.124.119/zabbix/zabbix.php?action=latest.view&filter_application=&filter_select=%E6%9C%88%E4%BD%BF%E7%94%A8%E7%8E%87&filter_set=1', '_blank');
          }
        }],
        grid: { top: '20%' },
        animationDurationUpdate: 1000,
        animationEasingUpdate: 'quinticInOut'
      };

      this.chartInstance = echarts.init(document.getElementById('storage-chart2') as HTMLElement);
      this.chartInstance.setOption(option);
    },

    async updateChart() {
      await this.fetchData();
      if (this.chartInstance) {
        const series = this.chartData.map((item, index) => {
          const value = parseFloat(item[Object.keys(item)[0]] as string) / 100;
          const color = value >= 0.95 ? this.alertColor : this.baseColor;
          return {
            radius: `${this.fixedRadius + value * 20}%`,
            data: [{ value, name: Object.keys(item)[0] }],
            color: color,
            itemStyle: {
              shadowBlur: 30,
              shadowColor: 'rgba(0, 255, 255, 0.8)', // 发光效果
              borderColor: 'rgba(255, 255, 255, 0.2)', // 边框颜色变暗
              borderWidth: 3
            }
          };
        });
        this.chartInstance.setOption({ series });
      }
    },

    startPulsatingEffect() {
      let growing = true;
      let shadowBlur = 30;

      setInterval(() => {
        shadowBlur = growing ? shadowBlur + 1 : shadowBlur - 1;
        if (shadowBlur >= 40) growing = false;
        if (shadowBlur <= 20) growing = true;

        if (this.chartInstance) {
          this.chartInstance.setOption({
            series: this.chartData.map((item, index) => ({
              itemStyle: {
                shadowBlur: shadowBlur,
                shadowColor: 'rgba(0, 255, 255, 0.8)'
              }
            }))
          });
        }
      }, 100); // 每0.1秒更新一次阴影变化
    },

    startAutoUpdate() {
      this.updateInterval = window.setInterval(this.updateChart, 300000); // 每五分钟更新一次图表
    },

    stopAutoUpdate() {
      if (this.updateInterval !== null) {
        window.clearInterval(this.updateInterval);
        this.updateInterval = null;
      }
    }
  }
});
</script>

<style scoped>
.chart-container {
  display: flex;
  /*justify-content: center;*/
  padding-left: 10px;
  padding-right: 10px;
  margin-top: -10px;

}

.chart {
  width: 100%;
  height: 520px;
}
</style>
