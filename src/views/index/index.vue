<template>
  <div id="index" ref="appRef">
    <div class="bg">
      <dv-loading v-if="loading">Loading...</dv-loading>
      <div v-else class="host-body">
        <div class="d-flex jc-center">
          <dv-decoration-10 class="dv-dec-10"/>
          <div class="d-flex jc-center">
            <dv-decoration-8 class="dv-dec-8" :color="decorationColors"/>
            <div class="title">
              <div class="title-container" style="flex-direction: column">

                <span class="title-text"><img src="/logo.png" class="logo-img" style="vertical-align: middle;">
                  高性能计算资源监控系统</span><br>
                <span style="font-size: 22px">High-Performance Computing Monitoring System Plus</span>
              </div>
              <dv-decoration-6
                  class="dv-dec-6"
                  :reverse="true"
                  :color="['#50e3c2', '#67a1e5']"
              />
            </div>
            <dv-decoration-8
                class="dv-dec-8"
                :reverse="true"
                :color="decorationColors"
            />
          </div>
          <dv-decoration-10 class="dv-dec-10-s"/>
        </div>

        <!-- 第二行 -->
        <div class="d-flex jc-between px-2">
          <div class="d-flex aside-width">
            <div class="react-left ml-4 react-l-s" style="margin-left: 10px">
              <span class="react-before"></span>
<!--              // 湛江字体大小-->
              <span class="text" style="font-size: 20px !important;">
    <img src="/location.png" alt="" style="width: 1em; height: 1em; vertical-align: middle;">
    四川-成都
</span>
            </div>
            <!--            <div class="react-left ml-3">-->
            <!--              <span class="text">{{ subtitle[1] }}</span>-->
            <!--            </div>-->
          </div>
          <div class="d-flex aside-width">
            <!--            <div class="react-right bg-color-blue mr-3">-->
            <!--              <span class="text fw-b">{{ subtitle[2] }}</span>-->
            <!--            </div>-->
            <div class="react-right mr-4 react-l-s">
              <span class="react-after"></span>
              <span class="text" style="font-size: 20px !important;">
                {{ timeInfo.dateYear }} {{ timeInfo.dateWeek }}
                {{ timeInfo.dateDay }}
              </span>
            </div>
          </div>
        </div>

        <div class="body-box">
          <!-- 第三行数据 -->
          <div class="content-box">
            <div>
              <dv-border-box-12>
<!--                地球-->
                <System/>
              </dv-border-box-12>
            </div>
            <div>
              <dv-border-box1>
<!--                排行榜-->
                <ranking/>
              </dv-border-box1>
            </div>
            <!-- 中间 -->
            <div>
              <dv-border-box1>
<!--                交换机-->
                <Network/>
              </dv-border-box1>
            </div>
            <div>
              <dv-border-box-12>

<!--                  网络曲线-->
                  <nettrend/>


<!--                  存储曲线-->
                  <PowerCurve/>

              </dv-border-box-12>
            </div>
          </div>

          <!-- 第四行数据 -->
          <div class="bototm-box">
            <dv-border-box-10>
              <div style="display: flex">
                <dv-decoration-9 style="width:50px;height:50px;margin-left: 0.5rem;margin-top: 0.5rem"></dv-decoration-9>
                <div style="font-size: 24px;font-weight: bold;padding-left: 5px;padding-top: 25px;color: white">存储容量趋势</div>
              </div>

<!--              套-->
              <GroupStorage/>
            </dv-border-box-10>

<!--            NAS-->
            <dv-border-box1>
<!--              实时-->
              <NASTestTimg/>
            </dv-border-box1>
            <dv-border-box1>
<!--              <NASTest7/>-->
              <RoundRank/>
            </dv-border-box1>
<!--            <dv-border-box1>-->
<!--              &lt;!&ndash; <NASTest30/> &ndash;&gt;-->

<!--            </dv-border-box1>-->
            <dv-border-box-10 style="display: flex;flex-direction: column;">
<!--              存储圆柱体-->
              <StorageDiskCylinder/>
            </dv-border-box-10>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import {
  defineComponent,
  ref,
  reactive,
  onMounted,
  onUnmounted,
} from 'vue'
import {formatTime} from '@/utils/index'
import {WEEK} from '@/constant/index'
import useDraw from '@/utils/useDraw'
import {title, subtitle, moduleInfo} from '@/constant/index'
import CenterLeft1 from '../centerLeft1/index.vue'
import CenterLeft2 from '../centerLeft2/index.vue'
import CenterRight1 from '../centerRight1/index.vue'
import CenterRight2 from '../centerRight2/index.vue'
import Centerleftsys from "@/views/centerleftsys.vue";
import Bolang from "@/views/bolang.vue";
import GroupStorage from "@/views/GroupStorageInfo.vue";
import Network from "@/views/network.vue";
import Storage from "@/views/centerRight2/Storage.vue";
import Storagecylinder from "@/views/storagecylinder_NotUse.vue";
import Nettrend from "@/views/nettrend.vue";
import PowerCurve from "@/views/PowerCurve.vue";
import StorageUtilization from "@/views/StorageUtilization_NotUse.vue";
import gethost from "@/views/zabbix/gethost.vue";
import getnetrate from "@/views/zabbix/getnetrate.vue";
import ranking from "@/views/ranking.vue";
import NASTest24 from "@/views/NAS-test24_NotUse.vue";
import NASTest7 from "@/views/NAS-test7.vue";
import NASTest30 from "@/views/NAS-test30.vue";
import NASTestTimg from "@/views/NAS-testTiming.vue";
import StorageDiskCylinder from "@/views/StorageDiskCylinder.vue";
import RoundRank from '@/views/RoundRank.vue';
import System from "@/views/System.vue";


export default defineComponent({
  components: {
    // CenterLeft1,
    // CenterLeft2,
    // CenterRight1,
    // CenterRight2,
    // Centerleftsys,
    // Bolang,
    GroupStorage,
    Network,
    // Storage,
    // Storagecylinder,
    Nettrend,
    PowerCurve,
    // StorageUtilization,
    // gethost,
    // getnetrate,
    ranking,
    // NASTest24,
    NASTest7,
    // NASTest30,
    NASTestTimg,
    StorageDiskCylinder,
    RoundRank,
    System

  },
  setup() {
    // console.log('==============')
    // * 颜色
    const decorationColors = ['#568aea', '#000000']
    // * 加载标识
    const loading = ref<boolean>(true)
    // * 时间内容
    const timeInfo = reactive({
      setInterval: 0,
      dateDay: '',
      dateYear: '',
      dateWeek: ''
    })
    // * 适配处理
    const {appRef, calcRate, windowDraw, unWindowDraw} = useDraw()
    // 生命周期
    onMounted(() => {
      // console.log('==============')
      cancelLoading()
      handleTime()
      // todo 屏幕适应
      windowDraw()
      calcRate()
    })

    onUnmounted(() => {
      unWindowDraw()
      clearInterval(timeInfo.setInterval)
    })

    // methods
    // todo 处理 loading 展示
    const cancelLoading = () => {
      setTimeout(() => {
        loading.value = false
      }, 500)
    }

    // todo 处理时间监听
    const handleTime = () => {
      timeInfo.setInterval = setInterval(() => {
        const date = new Date()
        timeInfo.dateDay = formatTime(date, 'HH: mm: ss')
        timeInfo.dateYear = formatTime(date, 'yyyy-MM-dd')
        timeInfo.dateWeek = WEEK[date.getDay()]
      }, 1000)
    }

    // return
    return {
      loading,
      timeInfo,
      appRef,
      title,
      subtitle,
      moduleInfo
    }
  }
})
</script>

<style lang="scss" scoped>
@import '@/assets/scss/index.scss';
</style>
