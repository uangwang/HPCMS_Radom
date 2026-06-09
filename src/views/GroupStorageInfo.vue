<template>
  <div class="container">
    <img src="@/assets/images/plateform.png" alt="平台" class="platform-image">
    <img src="@/assets/images/boat.png" alt="船" class="boat-image">
    <div id="chart"></div>
  </div>
</template>

<script>
import Highcharts from 'highcharts';
import Highcharts3D from 'highcharts/highcharts-3d';
import dayjs from 'dayjs';

Highcharts3D(Highcharts);

export default {
  name: 'GroupMemInfo',
  mounted() {
    const generateDates = () => {
      const dates = [];
      for (let i = 0; i < 10; i++) {
        dates.push(dayjs().subtract(i * 5, 'minute').format('YYYY-MM-DD HH:mm'));
      }
      return dates.reverse();
    };

    let dates = generateDates();

    const chart = Highcharts.chart('chart', {
      chart: {
        type: 'area',
        options3d: {
          enabled: true,
          alpha: 15,
          beta: 30,
          depth: 200
        },
        backgroundColor: 'transparent'
      },
      title: {
        text: '',
        align: 'left',
        style: {
          color: '#FFFFFF'
        }
      },
      accessibility: {
        description: '图表显示了四批次机器的存储容量，作为三个3D中的区域线系列排列。',
        keyboardNavigation: {
          seriesNavigation: {
            mode: 'serialize'
          }
        }
      },
      lang: {
        accessibility: {
          axis: {
            xAxisDescriptionPlural: '图表有4个未标记的X轴，每个系列一个。'
          }
        }
      },
      yAxis: {
        title: {
          text: '存储容量占比 (%)',
          x: -40,
          style: {
            color: '#FFFFFF'
          }
        },
        labels: {
          style: {
            color: '#FFFFFF'
          }
        },
        max: 100,
        gridLineDashStyle: 'Dash',
        gridLineColor: '#FFFFFF'
      },
      xAxis: [{
        visible: false,
        categories: dates,
        labels: { style: { color: '#FFFFFF' } }
      }, {
        visible: false,
        categories: dates,
        labels: { style: { color: '#FFFFFF' } }
      }, {
        visible: false,
        categories: dates,
        labels: { style: { color: '#FFFFFF' } }
      }, {
        visible: false,
        categories: dates,
        labels: { style: { color: '#FFFFFF' } }
      }, {
        visible: false,
        categories: dates,
        labels: { style: { color: '#FFFFFF' } }
      }],
      plotOptions: {
        areaspline: {
          depth: 100,
          groupPadding: 2,
          marker: { enabled: false },
          states: { inactive: { enabled: false } },
          lineWidth: 2,
          shadow: false,
          linecap: 'round'
        },
        spline: {
          marker: { enabled: false }
        }
      },
      tooltip: {
        valueSuffix: ' %',
        valueDecimals: 2 // 在tooltip中显示两位小数
      },
      legend: {
        symbolHeight: 40,
        symbolWidth: 40,
        y: 20,
        itemStyle: { color: '#FFFFFF', fontSize: '18px' },
        itemHoverStyle: { color: '#FFD700' },
        itemHiddenStyle: { color: '#808080' }
      },
      series: [{
        name: 'ps2019',
        lineColor: 'rgb(180,70,125)',
        color: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(107,70,180)'], [1, 'rgb(202,176,230)']]
        },
        fillColor: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgba(156,70,180,0.8)'], [1, 'rgba(218,176,230,0.8)']]
        },
        data: Array(10).fill().map(() => Number((Math.random() * 100).toFixed(2)))
      }, {
        xAxis: 1,
        lineColor: 'rgb(0,191,255)',
        color: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(0,191,255)'], [1, 'rgb(135,206,250)']]
        },
        fillColor: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(0,191,255,0.8)'], [1, 'rgb(135,206,250,0.8)']]
        },
        name: 'ps2021',
        data: Array(10).fill().map(() => Number((Math.random() * 100).toFixed(2)))
      }, {
        xAxis: 2,
        lineColor: 'rgba(255,252,56,0.5)',
        color: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(218,243,57)'], [1, 'rgb(222,230,173)']]
        },
        fillColor: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgba(243,240,57,0.8)'], [1, 'rgba(222,230,173,0.8)']]
        },
        name: 'ps2022',
        data: Array(10).fill().map(() => Number((Math.random() * 100).toFixed(2)))
      }, {
        xAxis: 3,
        lineColor: 'rgb(0,255,127)',
        color: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(0,255,127)'], [1, 'rgb(144,238,144)']]
        },
        fillColor: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgba(0,255,127,0.8)'], [1, 'rgb(144,238,144,0.8)']]
        },
        name: 'ps2023',
        data: Array(10).fill().map(() => Number((Math.random() * 100).toFixed(2)))
      }, {
        xAxis: 4,
        lineColor: 'rgb(255,60,0)',
        color: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgb(255,38,0)'], [1, 'rgb(238,180,144)']]
        },
        fillColor: {
          linearGradient: {x1: 0, y1: 0, x2: 0, y2: 1},
          stops: [[0, 'rgba(255,166,0,0.8)'], [1, 'rgba(238,161,144,0.8)']]
        },
        name: 'ps2024',
        data: Array(10).fill().map(() => Number((Math.random() * 100).toFixed(2)))
      }],
      credits: {
        enabled: false
      }
    });

    const updateChartData = () => {
      dates = generateDates();
      chart.xAxis.forEach(axis => axis.setCategories(dates, false));

      chart.series.forEach(series => {
        let currentData = series.data.map(point => point.y);
        currentData.push(Number((Math.random() * 100).toFixed(2)));
        if (currentData.length > 10) {
          currentData.shift();
        }
        series.setData(currentData, false);
      });

      chart.redraw();
    };

    setInterval(updateChartData, 180000); // Update every 3m
  }
}
</script>

<style scoped>
.container {
  position: relative;
  width: 445px;
  height: 440px;
}

.platform-image {
  position: absolute;
  top: 0;
  right: 0;
  width: 50%;
  height: 50%;
  object-fit: cover;
}

.boat-image {
  position: absolute;
  width: 30%;
  height: auto;
  right: 30px;
  bottom: 90px;
  z-index: 0;
}

.platfrom {
  z-index: 1;
}
</style>
