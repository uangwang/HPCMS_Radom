const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getDiskInfo() {
    let totalUsedDiskCapacityPercent = 0;         // 所有主机的总使用率
    let allocatableDiskCapacityPercent = 0;       // 可分配容量百分比
    const totalDiskCapacity = 1000;               // 总容量固定为1000
    let targetHostCount = 0;                      // 符合条件的主机数量

    // 定义要过滤的主机名列表
    const targetHosts = ['ps300-2019', 'ps300-2021', 'ps300-2022', 'ps300-2023','ps300-2024'];//要加

    try {
        const authToken = await getAuthToken();

        // 获取主机列表
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name']
            },
            auth: authToken,
            id: 1
        });

        const hosts = hostsResponse.data.result;

        for (const host of hosts) {
            // 只处理指定主机名的主机
            if (!targetHosts.includes(host.name)) {
                continue;
            }

            targetHostCount++; // 增加符合条件的主机计数

            // 获取磁盘相关指标
            const diskItemsResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        key_: 'overallUtility'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            });

            const diskItems = diskItemsResponse.data.result;

            // 根据主机名和“总容量使用率”进行过滤
            const relevantItems = diskItems.filter(item => item.name === `${host.name}总容量使用率`);

            if (relevantItems.length > 0) {
                // 假设每个主机只有一个匹配的项
                const item = relevantItems[0];
                let value = parseFloat(item.lastvalue);

                // 如果值是小数（0-1），需要转换为百分比
                if (value < 1) {
                    value *= 100;
                }

                // console.log(`主机 ${host.name} 的总容量使用率: ${value.toFixed(2)}%`);
                totalUsedDiskCapacityPercent += value;
            }
        }

        // 计算总体已使用容量百分比
        let averageUsedDiskCapacityPercent = 0;
        if (targetHostCount > 0) {
            averageUsedDiskCapacityPercent = totalUsedDiskCapacityPercent / targetHostCount;
        }

        // 计算可分配容量百分比
        allocatableDiskCapacityPercent = (100 - averageUsedDiskCapacityPercent).toFixed(2);

        // 打印计算结果
        // console.log(`总体总容量: ${totalDiskCapacity} MB`);
        // console.log(`总体已使用容量百分比: ${averageUsedDiskCapacityPercent.toFixed(2)}%`);
        // console.log(`总体可分配容量百分比: ${allocatableDiskCapacityPercent}%`);

        // 返回结果
        return {
            usedDiskCapacityPercent: averageUsedDiskCapacityPercent.toFixed(2),
            allocatableDiskCapacityPercent,
            totalDiskCapacity
        };
    } catch (error) {
        console.error('获取磁盘信息时出错:', error);
        throw error;
    }
}

// 导出获取最新值的函数
module.exports = {
    getDiskInfo,
};

// 调用函数
// getDiskInfo();
