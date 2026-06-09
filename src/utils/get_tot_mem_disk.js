const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getMemoryAndDiskInfo() {
    let usedMemoryCapacity = 0;        // 已使用内存容量
    let totalMemoryCapacity = 0;       // 总内存容量
    let allocatableMemoryCapacity = 0; // 可分配内存容量（总内存容量 - 已使用内存容量）

    let usedDiskCapacity = 0;          // 已使用磁盘容量
    let totalDiskCapacity = 0;         // 总磁盘容量
    let allocatableDiskCapacity = 0;   // 可分配磁盘容量（总磁盘容量 - 已使用磁盘容量）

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
        // console.log('Hosts:', hosts); // 打印主机列表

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
            // console.log(`Memory Items for host ${host.name}:`, memoryItems); // 打印内存项

            const totalMemoryItem = memoryItems.find(item => item.name === 'Total memory');
            const totalMemoryCapacityItem = totalMemoryItem ? parseFloat(totalMemoryItem.lastvalue) : 0;

            const availableMemoryItem = memoryItems.find(item => item.name === 'Available memory');
            const availableMemoryItemValue = availableMemoryItem ? parseFloat(availableMemoryItem.lastvalue) : 0;

            const hostTotalMemoryCapacity = totalMemoryCapacityItem;
            const hostUsedMemoryCapacity = hostTotalMemoryCapacity - availableMemoryItemValue;

            totalMemoryCapacity += hostTotalMemoryCapacity;
            usedMemoryCapacity += hostUsedMemoryCapacity;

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
            // console.log(`Disk Items for host ${host.name}:`, diskItems); // 打印磁盘项

            if (diskItems.length > 0) {
                // 计算磁盘数据
                const totalDiskItems = diskItems.filter(item => item.name.includes('Total space'));
                const usedDiskItems = diskItems.filter(item => item.name.includes('Used space'));

                totalDiskItems.forEach(item => {
                    totalDiskCapacity += parseFloat(item.lastvalue);
                });

                usedDiskItems.forEach(item => {
                    usedDiskCapacity += parseFloat(item.lastvalue);
                });
            }
        }

        // 计算内存容量百分比
        allocatableMemoryCapacity = totalMemoryCapacity - usedMemoryCapacity;
        const availableMemoryCapacityPercent = (allocatableMemoryCapacity / totalMemoryCapacity * 100).toFixed(2);
        const usedMemoryCapacityPercent = (usedMemoryCapacity / totalMemoryCapacity * 100).toFixed(2);

        // 计算磁盘容量百分比
        allocatableDiskCapacity = totalDiskCapacity - usedDiskCapacity;
        const availableDiskCapacityPercent = (allocatableDiskCapacity / totalDiskCapacity * 100).toFixed(2);
        const usedDiskCapacityPercent = (usedDiskCapacity / totalDiskCapacity * 100).toFixed(2);

        // 计算总体可用容量占比
        const totalAvailableCapacity = allocatableMemoryCapacity + allocatableDiskCapacity;
        const totalCapacity = totalMemoryCapacity + totalDiskCapacity;
        const availableCapacityPercent = (totalAvailableCapacity / totalCapacity * 100).toFixed(2);

        // // 打印计算结果
        // console.log(`总体内存总容量: ${totalMemoryCapacity.toFixed(2)} MB`);
        // console.log(`总体已使用内存容量: ${usedMemoryCapacity.toFixed(2)} MB`);
        // console.log(`总体可分配内存容量: ${allocatableMemoryCapacity.toFixed(2)} MB`);
        // console.log(`总体内存可用容量百分比: ${availableMemoryCapacityPercent}%`);
        // console.log(`总体内存已使用容量百分比: ${usedMemoryCapacityPercent}%`);
        //
        // console.log(`总体磁盘总容量: ${totalDiskCapacity.toFixed(2)} MB`);
        // console.log(`总体已使用磁盘容量: ${usedDiskCapacity.toFixed(2)} MB`);
        // console.log(`总体可分配磁盘容量: ${allocatableDiskCapacity.toFixed(2)} MB`);
        // console.log(`总体磁盘可用容量百分比: ${availableDiskCapacityPercent}%`);
        // console.log(`总体磁盘已使用容量百分比: ${usedDiskCapacityPercent}%`);
        //
        // console.log(`总体（内存加磁盘）可用容量占总体总容量的百分比: ${availableCapacityPercent}%`);

        // 返回结果
        return {
            usedMemoryCapacity,
            allocatableMemoryCapacity,
            totalMemoryCapacity,
            availableMemoryCapacityPercent,
            usedMemoryCapacityPercent,
            usedDiskCapacity,
            allocatableDiskCapacity,
            totalDiskCapacity,
            availableDiskCapacityPercent,
            usedDiskCapacityPercent,
            availableCapacityPercent
        };
    } catch (error) {
        console.error('获取内存和磁盘信息时出错:', error);
        throw error;
    }
}

// 导出获取最新值的函数
module.exports = {
    getMemoryAndDiskInfo, // 直接导出获取最新数据的函数
};

// 调用函数
// getMemoryAndDiskInfo();
