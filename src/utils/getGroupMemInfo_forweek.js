const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');
const {createLogger} = require("vuex");

async function getHostsByGroup(groupNames) {
    try {
        const authToken = await getAuthToken();

        // 获取主机组信息
        const groupsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid', 'name'],
                filter: {
                    name: groupNames
                }
            },
            auth: authToken,
            id: 1
        });

        const groups = groupsResponse.data.result;

        if (groups.length === 0) {
            console.log('未找到指定的主机组。');
            return [];
        }

        const resultArray = [];

        for (const group of groups) {
            const hostsResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'host.get',
                params: {
                    output: ['hostid', 'name'],
                    groupids: group.groupid,
                    selectInterfaces: ['ip']
                },
                auth: authToken,
                id: 1
            });

            const hosts = hostsResponse.data.result;

            let totalMemoryCapacity = 0;
            let usedMemoryCapacity = 0;
            let totalDiskCapacity = 0;
            let usedDiskCapacity = 0;

            const sevenDayData = []; // 用于存储最近7天的数据

            for (const host of hosts) {
                // 获取内存相关指标
                const memoryItemsResponse = await axios.post(ZABBIX_API_URL, {
                    jsonrpc: '2.0',
                    method: 'item.get',
                    params: {
                        output: ['itemid', 'name', 'lastvalue'],
                        hostids: host.hostid,
                        search: {
                            key_: 'vm.memory.size'
                        },
                        sortfield: 'name'
                    },
                    auth: authToken,
                    id: 1
                });

                const memoryItems = memoryItemsResponse.data.result;

                const totalMemoryItem = memoryItems.find(item => item.name === 'Total memory');
                const availableMemoryItem = memoryItems.find(item => item.name === 'Available memory');

                // 如果没有找到 totalMemoryItem 或 availableMemoryItem，记录警告并跳过此主机
                if (!totalMemoryItem || !availableMemoryItem) {
                    console.warn(`主机 ${host.name} 缺少内存项，跳过此主机。`);
                    continue;
                }

                try {
                    // 获取最近7天的趋势数据
                    const trendMemoryData = await getTrendData(authToken, totalMemoryItem, availableMemoryItem);

                    // 更新总体内存容量数据
                    trendMemoryData.forEach(dayData => {
                        const { date, totalMemory, usedMemory } = dayData;
                        sevenDayData.push({
                            date,
                            totalMemory,
                            usedMemory,
                            totalDisk: 0, // 临时值，稍后将用磁盘数据更新
                            usedDisk: 0
                        });

                        totalMemoryCapacity += totalMemory;
                        usedMemoryCapacity += usedMemory;
                    });
                } catch (trendError) {
                    console.error(`获取主机 ${host.name} 的趋势数据时出错:`, trendError);
                    continue;
                }

                // 获取磁盘相关指标
                const diskItemsResponse = await axios.post(ZABBIX_API_URL, {
                    jsonrpc: '2.0',
                    method: 'item.get',
                    params: {
                        output: ['itemid', 'name', 'lastvalue'],
                        hostids: host.hostid,
                        search: {
                            key_: 'vfs.fs.size'
                        },
                        sortfield: 'name'
                    },
                    auth: authToken,
                    id: 1
                });

                const diskItems = diskItemsResponse.data.result;

                // 获取磁盘趋势数据
                if (diskItems.length > 0) {
                    const trendDiskData = await getTrendData(authToken, diskItems);

                    trendDiskData.forEach((dayData, index) => {
                        sevenDayData[index].totalDisk = dayData.totalDisk;
                        sevenDayData[index].usedDisk = dayData.usedDisk;

                        totalDiskCapacity += dayData.totalDisk;
                        usedDiskCapacity += dayData.usedDisk;
                    });
                }
            }

            // 计算总体可用容量占比
            const totalAvailableCapacity = totalMemoryCapacity - usedMemoryCapacity + totalDiskCapacity - usedDiskCapacity;
            const totalCapacity = totalMemoryCapacity + totalDiskCapacity;
            const availableCapacityPercent = (totalAvailableCapacity / totalCapacity * 100).toFixed(2);
            console.log('totalMemoryCapacity:', totalMemoryCapacity);

            resultArray.push({
                groupName: group.name,
                totalMemoryCapacity: totalMemoryCapacity.toFixed(2) + ' bytes',
                usedMemoryCapacity: usedMemoryCapacity.toFixed(2) + ' bytes',
                totalDiskCapacity: totalDiskCapacity.toFixed(2) + ' bytes',
                usedDiskCapacity: usedDiskCapacity.toFixed(2) + ' bytes',
                availableCapacityPercent: availableCapacityPercent + '%',
                sevenDayData: sevenDayData.map(data => ({
                    date: data.date,
                    totalMemory: data.totalMemory.toFixed(2) + ' bytes',
                    usedMemory: data.usedMemory.toFixed(2) + ' bytes',
                    totalDisk: data.totalDisk.toFixed(2) + ' bytes',
                    usedDisk: data.usedDisk.toFixed(2) + ' bytes'
                }))
            });
        }
        console.log(resultArray);
        return resultArray;

    } catch (error) {
        console.error('获取主机信息时出错:', error);
        throw error;
    }
}

// 获取趋势数据
async function getTrendData(authToken, totalItem, availableItem) {
    if (!totalItem || !availableItem) {
        throw new Error('无效的内存项传递给 getTrendData');
    }

    const now = Math.floor(Date.now() / 1000);
    const oneDay = 86400; // 一天的秒数
    const sevenDaysAgo = now - 7 * oneDay;

    const trendsResponse = await axios.post(ZABBIX_API_URL, {
        jsonrpc: '2.0',
        method: 'trend.get',
        params: {
            output: ['itemid', 'value_avg', 'clock'],
            itemids: [totalItem.itemid, availableItem.itemid],
            time_from: sevenDaysAgo,
            time_till: now
        },
        auth: authToken,
        id: 1
    });

    const trends = trendsResponse.data.result;

    const trendData = trends.reduce((acc, trend) => {
        const date = new Date(trend.clock * 1000).toISOString().split('T')[0];

        if (!acc[date]) {
            acc[date] = { date, totalMemory: 0, usedMemory: 0 };
        }

        if (trend.itemid === totalItem.itemid) {
            acc[date].totalMemory = parseFloat(trend.value_avg);
        } else if (trend.itemid === availableItem.itemid) {
            acc[date].usedMemory = acc[date].totalMemory - parseFloat(trend.value_avg);
        }

        return acc;
    }, {});

    return Object.values(trendData);
}

// 导出获取主机信息的函数
module.exports = {
    getHostsByGroup
};

// 示例调用
getHostsByGroup(['批次1', '批次2', '批次3']).then(result => console.log(result)).catch(console.error);
