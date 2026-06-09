<template>
  <div class="chart-container">
    <div id="storage-chart" class="chart"></div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import * as echarts from 'echarts';

export default defineComponent({
  name: 'NasStorageChart24',
  data() {
    return {
      chartData: [] as { [key: string]: string }[], // 类型已明确定义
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
        ['52%', '31%'], ['23%', '45%'], ['78%', '49%'], // 六个位置泡泡球
        ['48%', '62%'], ['20%', '77%'], ['78%', '80%']
      ],
      updateInterval: null as number | null,
      fixedRadius: 10 // 固定气泡的最小半径百分比
    };
  },
  mounted() {
    this.generateInitialData();
    this.initChart();
    this.startAutoUpdate();
    this.startPulsatingEffect();
  },
  beforeUnmount() {
    this.stopAutoUpdate();
    // 销毁 ECharts 实例，释放资源
    if (this.chartInstance) {
      this.chartInstance.dispose();
      this.chartInstance = null;
    }
  },
  methods: {
    generateInitialData() {
      const hostNames = ['主机A', '主机B', '主机C', '主机D', '主机E', '主机F'];
      this.chartData = hostNames.map(name => {
        const randomValue = (90 + Math.random() * 10).toFixed(2);
        return { [name]: randomValue };
      }).sort((a, b) => {
        const valueA = parseFloat(Object.values(a)[0] as string); // 类型断言
        const valueB = parseFloat(Object.values(b)[0] as string); // 类型断言
        return valueB - valueA;
      });
    },

    initChart() {
      // 提取 SolidBubble 为一个独立的函数，方便复用配置结构
      const createSolidBubbleOptions = (item: { [key: string]: string }, index: number) => {
        const key = Object.keys(item)[0];
        const value = parseFloat(item[key]) / 100; // 值转换为 0-1 之间
        const color = value >= 0.95 ? this.alertColor : this.baseColor;
        const radiusValue = this.fixedRadius + value * 20; // 计算半径

        return {
          type: 'pie',
          radius: `${radiusValue}%`, // 半径使用计算值
          center: this.centerOffsets[index] || ['50%', '50%'],
          data: [{ value, name: key }], // 数据使用当前值和键
          label: {
            normal: {
              formatter: () => { // 这里的 value 和 key 来自闭包捕获的当前值
                const percent = `${(value * 100).toFixed(0)}%`;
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
            shadowBlur: 30, // 初始阴影模糊度
            shadowColor: 'rgba(0, 255, 255, 0.8)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderWidth: 3
          },
          animationType: 'scale',
          animationEasing: 'elasticOut',
          animationDelay: (idx: number) => idx * 100, // 注意：这里的 idx 是 data 数组的索引，对于只有一个数据的 pie 来说总是 0
          // animationDelay: index * 100, // 可以根据系列的 index 设置延迟
          emphasis: {
            scale: true,
            scaleSize: 10
          }
        };
      };


      const option: echarts.EChartsOption = {
        series: this.chartData.map((item, index) => createSolidBubbleOptions(item, index)), // 使用函数生成初始系列
        title: {
          text: 'NAS存储利用率实时峰值 Top6',
          left: 'center',
          top: '10%',
          textStyle: { color: '#fff', fontSize: 20 }
        },
        graphic: [{
          type: 'rect',
          left: 'center',
          top: '10%',
          shape: { width: 250, height: 30 },
          invisible: true, // 使其不可见，但仍可响应点击
          onclick: () => {
            // window.open('http://192.168.124.119/zabbix/zabbix.php?action=latest.view&filter_application=&filter_select=ps300&filter_set=1', '_blank');
            console.log('标题被点击'); // 替换为实际跳转或操作
          }
        }],
        grid: { top: '20%' }, // grid 对于 pie chart 通常影响不大，除非有其他坐标系组件
        animationDurationUpdate: 1000, // 更新动画的时长
        animationEasingUpdate: 'quinticInOut' // 更新动画的缓动效果
      };

      const chartDom = document.getElementById('storage-chart') as HTMLElement;
      // 确保 DOM 存在再初始化
      if (chartDom) {
        this.chartInstance = echarts.init(chartDom);
        this.chartInstance.setOption(option);
      } else {
        console.error("未能找到 DOM 元素 #storage-chart");
      }

      // 添加窗口大小调整监听器
      window.addEventListener('resize', this.handleResize);
    },

    updateChart() {
      // 1. 更新数据
      this.chartData = this.chartData.map(item => {
        const key = Object.keys(item)[0];
        let currentValue = parseFloat(item[key]);
        const change = (Math.random() * 2 - 1); // 随机变化 -1 到 +1
        let newValue = currentValue + change;

        // 限制数值范围在 90 到 100 之间
        newValue = Math.max(90, Math.min(100, newValue));

        return { [key]: newValue.toFixed(2) };
      }).sort((a, b) => {
        // 排序，确保 Top6 是按当前值降序排列
        const valueA = parseFloat(Object.values(a)[0] as string);
        const valueB = parseFloat(Object.values(b)[0] as string);
        return valueB - valueA;
      });

      // 2. 如果 ECharts 实例存在，则更新配置
      if (this.chartInstance) {
        // 重新生成 series 配置数组，这次包含完整的、使用最新数据的配置
        const series = this.chartData.map((item, index) => {
          const key = Object.keys(item)[0];           // 获取当前项的主机名
          const value = parseFloat(item[key]) / 100; // 获取当前项的值 (0-1)
          const color = value >= 0.95 ? this.alertColor : this.baseColor; // 根据阈值确定颜色
          const radiusValue = this.fixedRadius + value * 20; // 计算半径

          // 返回该系列项的完整配置，*必须包含 label 配置*
          return {
            // id: key, // 可以考虑给系列添加 id，方便后续可能的精确查找，但这里基于 index 更新也足够
            radius: `${radiusValue}%`,          // 更新半径
            center: this.centerOffsets[index],  // 更新中心位置 (虽然没变，但最好包含)
            data: [{ value, name: key }],      // 更新数据点 (value 和 name)
            itemStyle: {                       // 更新样式
              color: color,
              // 基础 shadowBlur，由 startPulsatingEffect 动画控制实际模糊度
              shadowBlur: 30,
              shadowColor: 'rgba(0, 255, 255, 0.8)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              borderWidth: 3
            },
            // *** 关键：为更新操作提供新的 label 配置 ***
            label: {
              normal: {
                // formatter 现在使用 map 循环中当前的 value 和 key
                formatter: () => {
                  const percent = `${(value * 100).toFixed(0)}%`;
                  return `{a|${percent}}\n{b|${key}}`;
                },
                rich: { // 必须再次提供 rich 样式定义
                  a: { fontSize: 20, fontWeight: 'bold', color: 'white' },
                  b: { fontSize: 14, lineHeight: 20, color: 'white' }
                },
                position: 'center'
              }
            },
            // 保持 emphasis 效果一致性
            emphasis: {
              scale: true,
              scaleSize: 10
            }
          };
        });

        // 使用 setOption 更新图表，ECharts 会智能地合并或替换配置
        this.chartInstance.setOption({ series });
      }
    },

    startPulsatingEffect() {
      let growing = true;
      let shadowBlur = 30; // 初始模糊度

      // 使用 requestAnimationFrame 或 setInterval 实现动画
      const animate = () => {
        if (!this.chartInstance) return; // 实例不存在则停止

        shadowBlur = growing ? shadowBlur + 0.5 : shadowBlur - 0.5; // 平滑变化
        if (shadowBlur >= 40) {
          shadowBlur = 40; // 限制最大值
          growing = false;
        }
        if (shadowBlur <= 20) {
          shadowBlur = 20; // 限制最小值
          growing = true;
        }

        // 仅更新所有系列的 itemStyle.shadowBlur 属性
        // 注意：这里假设所有气泡共享同一个脉冲效果
        // 如果需要独立脉冲，逻辑会更复杂
        this.chartInstance.setOption({
          series: this.chartData.map(() => ({ // 为每个系列生成一个最小化更新对象
            itemStyle: {
              shadowBlur: shadowBlur
              // 不需要重复设置 shadowColor，除非它也变化
            }
          }))
        });

        requestAnimationFrame(animate); // 使用 rAF 优化动画性能
      };
      // 启动动画循环
      // animate();

      // 如果仍想用 setInterval:
      setInterval(() => {
        if (!this.chartInstance) return;
        shadowBlur = growing ? shadowBlur + 1 : shadowBlur - 1;
        if (shadowBlur >= 40) growing = false;
        if (shadowBlur <= 20) growing = true;

        this.chartInstance.setOption({
          series: this.chartData.map(() => ({
            itemStyle: {
              shadowBlur: shadowBlur,
              //  shadowColor: 'rgba(0, 255, 255, 0.8)' // 这个颜色不变，可以不设置
            }
          }))
        });
      }, 100); // 维持原有的 100ms 间隔
    },

    startAutoUpdate() {
      // 先执行一次更新，避免初始延迟
      this.updateChart();
      // 设置定时器
      this.updateInterval = window.setInterval(this.updateChart, 180000); // 三分钟更新一次
    },

    stopAutoUpdate() {
      if (this.updateInterval !== null) {
        window.clearInterval(this.updateInterval);
        this.updateInterval = null;
      }
      // 移除窗口大小调整监听器
      window.removeEventListener('resize', this.handleResize);
    },

    // 新增：处理窗口大小变化，重新绘制图表
    handleResize() {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    }
  }
});
</script>

<style scoped>
.chart-container {
  display: flex;
  padding-left: 10px;
  padding-right: 10px;
  margin-top: -10px; /* 保持原有样式 */
  width: 100%;     /* 确保容器宽度 */
  height: 520px;    /* 确保容器高度 */
  box-sizing: border-box; /* 包含 padding 在宽高内 */
}

.chart {
  width: 100%;  /* 图表宽度占满容器 */
  height: 100%; /* 图表高度占满容器 */
}
</style>
