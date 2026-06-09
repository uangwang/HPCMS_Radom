## 一、项目描述

- 这里一个基于 Zabbix\Vue3、JavaScript、TypeScript、DataV、ECharts 框架的 " **数据大屏项目** "，系统通过开源监控软件Zabbix采集数据，采用新版动态屏幕适配方案，支持数据动态刷新渲染、内部DataV、ECharts图表都支持自由替换。组件详情请点击下方 ECharts 和 DataV 文档。
- 项目由成都理工大学的学生cdutksw@163.com开发，目前还在学习阶段，欢迎大家一起交流学习。
- 该项目的最初模板借鉴了https://gitee.com/MTrun/vue-big-screen-plugin，感谢作者的开源分享。
- 项目按照 1920*1080 比例设计，支持任何尺寸的同比例缩放。F11 全屏查看效果更佳。
- 项目封装的 ECharts 区域使用了全部引入的方式，增加了打包体积，在实际运用中请使用 **按需引入**。
- 拉取项目之后，建议按照自己的功能区域重命名文件，现以简单的位置进行区分。
- 项目环境：@vue/cli-5.0.8、DataV-2.10、Echarts-5.1.1、Npm-6.14.15、Node-v14.17.6。
- 请拉取 main 分支的代码，其余分支是开发小组成员的分支。开发成员进入自己的分支进行开发，开发完成后无误后合并到 main 分支。
- 地图数据暂时未使用，后续更新会使用到
- 注意：dataV 暂不支持 Vue3 的数据更新，可以正常使用静态组件（边框等），如果动态数据修改的需求可以参考npm库 `bin-datav` 的源码进行更改。

友情链接：

1.  [Vue3 官方文档](https://composition-api.vuejs.org/zh/api.html#setup)
2.  [DataV 官方文档](http://datav.jiaminghi.com/guide/)
3.  [echarts 实例](https://echarts.apache.org/examples/zh/index.html)，[echarts API 文档](https://echarts.apache.org/zh/api.html#echarts)

项目展示-红色方框部分为已完成数据绑定部分，其余部分为静态随机数据：
![img_1.png](img_1.png)
![img.png](img.png)

## 二、主要文件介绍

| 文件                        | 作用/功能                                                      |
| --------------------------- | -------------------------------------------------------------- |
| main.ts                     | 主目录文件，引入注册 自定义组件、DataV 、样式等数据            |
| views/*                     | 界面各个区域组件按照位置来命名，index 是项目主结构             |
| constant/*                  | 静态数据项，所有的标题和图标都配置在这里                       |
| utils/*                     | 全局公共函数（包含屏幕适配函数）                               |
| assets/*                    | 静态资源目录，放置图片与全局样式（index 文件样式单独放在这里） |
| components/echart           | 封装的全局图表渲染函数                                         |
| components/componentInstall | 全局组件注册位置                                               |
| common/*                    | 通用数据配置项（放置 echart 样式与地图数据）                   |
| router/*                    | 路由配置区域                                                   |
| store/*                     | Vuex 相关区域                                                  |
| src/ *.d.ts                 | 全局类型声明文件                                               |
| view/nettrend               | 网络进出口速率趋势                                             |
| view/network                | 网络资源监测                                                   |
| view/storagecylinder        | 存储资源监测                                                   |
| view/ranking                | 中间三个排行榜                                                 |
| view/multifaced             | 存储容量趋势                                                   |
| view/centerleftsysy         | 系统资源监测                                                   |
| view/storageUtilization     | NAS的三个模块                                                  |


### 启动项目



1. 需要提前安装好 `nodejs` 与 `yarn`,下载项目后在项目主目录下运行 `yarn` 拉取依赖包。安装完依赖包之后然后使用 `vue-cli` 或者直接使用命令`npm run serve`，就可以启动项目，启动项目后最好是手动全屏查看（按 F11）。如果编译项目的时候提示没有 DataV 框架的依赖，输入 `npm install @jiaminghi/data-view` 或者 `yarn add @jiaminghi/data-view` 进行手动安装。

2. 如果安装完依赖 @jiaminghi 报错 `<template v-for> key should be placed on the <template> tag` 类似的bug，我已经做了修复，大家把此工程目录下的 `other_modules/@jiaminghi.rar` 解压并替换掉 node_modules 里面的同名文件（或者手动修改，只需要把 v-for 移动到下方标签里，并删除 template 即可），我已经给作者提了 Issues 希望大家拉取的时候没有这个错误，

3. 本人还未修正该报错，故每次npm新依赖时，再次手动修改

4. 如果不想每次都修改依赖，可以使用社区封装的 vue3 版本的 DataV：我怕报错还是手动修改的
[https://gitee.com/kjgl77/datav-vue3]
[https://gitee.com/wangbin3162/bin-datav?_from=gitee_search]

5.链接zabbixapi,记得修改src/utils/login.js钟的ip,如果是zbx5.x之后的版本，请将下列user修改为username

### 屏幕适配

屏幕适配方案放弃了rem 方案，使用更通用的 `css3：scale` 缩放方案，项目的基准尺寸是 `1920px*1080px`，所以支持用比例屏幕 100% 填充，如果非同比例则会自动计算比例居中填充，不足的部分则留白。实现代码在 `src/utils/userDraw.ts` 中，通过 `ref` 指向 `views/index` ，如果觉得适配方案不能试图您的场景，则可以自行修改方案。

## 其余

- 项目还在开发阶段，后续会增加更多的功能。
- 尽量避免屎山代码，，项目开发难免会有问题和 BUG，如果有问题请告知，欢迎交流，非常感谢！
- 项目由成都理工大学地球物理学院李勇教授指导，感谢李老师的支持。
## 联系方式

email: cdutksw@163.com
