const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getMemoryInfo() {
    let usedCapacity = 0;        // 已使用容量
    let totalCapacity = 0;       // 总容量
    let allocatableCapacity = 0; // 可分配容量（总容量 - 已使用容量）

    try {
        const authToken = await getAuthToken();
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
            const totalMemoryCapacity = totalMemoryItem ? parseFloat(totalMemoryItem.lastvalue) : 0;

            const totalSwapSpaceItem = memoryItems.find(item => item.name === 'Total swap space');
            const totalSwapCapacity = totalSwapSpaceItem ? parseFloat(totalSwapSpaceItem.lastvalue) : 0;

            const availableMemoryItem = memoryItems.find(item => item.name === 'Available memory');
            const availableMemory = availableMemoryItem ? parseFloat(availableMemoryItem.lastvalue) : 0;

            const hostTotalCapacity = totalMemoryCapacity + totalSwapCapacity;
            const hostUsedCapacity = hostTotalCapacity - availableMemory;

            totalCapacity += hostTotalCapacity;
            usedCapacity += hostUsedCapacity;

            // console.log(`主机: ${host.name}`);
            // console.log(`总容量: ${hostTotalCapacity.toFixed(2)} MB`);
            // console.log(`可用容量: ${availableMemory.toFixed(2)} MB`);
            // console.log(`已用容量: ${hostUsedCapacity.toFixed(2)} MB`);
            // console.log('--------------------------');
        }

        // 计算可分配容量
        allocatableCapacity = totalCapacity - usedCapacity;

        // 计算百分比
        const availableCapacityPercent = (allocatableCapacity / totalCapacity * 100).toFixed(2);
        const usedCapacityPercent = (usedCapacity / totalCapacity * 100).toFixed(2);

        // 打印计算结果
        console.log(`总体总容量: ${totalCapacity.toFixed(2)} MB`);
        console.log(`总体已使用容量: ${usedCapacity.toFixed(2)} MB`);
        console.log(`总体可分配容量: ${allocatableCapacity.toFixed(2)} MB`);
        console.log(`总体可用容量百分比: ${availableCapacityPercent}%`);
        console.log(`总体已使用容量百分比: ${usedCapacityPercent}%`);

        // 返回结果
        return {
            usedCapacity,
            allocatableCapacity,
            totalCapacity,
            availableCapacityPercent,
            usedCapacityPercent
        };
    } catch (error) {
        console.error('获取内存信息时出错:', error);
        throw error;
    }
}

// 导出获取最新值的函数
module.exports = {
    getMemoryInfo, // 直接导出获取最新数据的函数
};
// getMemoryInfo();
