const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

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
            const allocatableMemoryCapacity = totalMemoryCapacity - usedMemoryCapacity;
            const availableMemoryCapacityPercent = (allocatableMemoryCapacity / totalMemoryCapacity * 100).toFixed(2);
            const usedMemoryCapacityPercent = (usedMemoryCapacity / totalMemoryCapacity * 100).toFixed(2);

            // 计算磁盘容量百分比
            const allocatableDiskCapacity = totalDiskCapacity - usedDiskCapacity;
            const availableDiskCapacityPercent = (allocatableDiskCapacity / totalDiskCapacity * 100).toFixed(2);
            const usedDiskCapacityPercent = (usedDiskCapacity / totalDiskCapacity * 100).toFixed(2);

            // 计算总体可用容量占比
            const totalAvailableCapacity = allocatableMemoryCapacity + allocatableDiskCapacity;
            const totalCapacity = totalMemoryCapacity + totalDiskCapacity;
            const availableCapacityPercent = (totalAvailableCapacity / totalCapacity * 100).toFixed(2);

            // resultArray.push({
            //     groupName: group.name,
            //     totalMemoryCapacity: totalMemoryCapacity.toFixed(2) + ' bytes',
            //     usedMemoryCapacity: usedMemoryCapacity.toFixed(2) + ' bytes',
            //     availableMemoryCapacityPercent: availableMemoryCapacityPercent + '%',
            //     usedMemoryCapacityPercent: usedMemoryCapacityPercent + '%',
            //     totalDiskCapacity: totalDiskCapacity.toFixed(2) + ' bytes',
            //     usedDiskCapacity: usedDiskCapacity.toFixed(2) + ' bytes',
            //     availableDiskCapacityPercent: availableDiskCapacityPercent + '%',
            //     usedDiskCapacityPercent: usedDiskCapacityPercent + '%',
            //     availableCapacityPercent: availableCapacityPercent + '%'
            //
            // });
            let value =Number(((usedMemoryCapacity + usedDiskCapacity) /Math.pow(1024, 3)).toFixed(2));
            resultArray.push(isNaN(value)? 0 : value);
        }
        // console.log(resultArray);
        return resultArray;

    } catch (error) {
        console.error('获取主机信息时出错:', error);
        throw error;
    }
}

// 导出获取主机信息的函数
module.exports = {
    getHostsByGroup
};

// 示例调用
// 示例调用
// getHostsByGroup(['ps2019'])
//     .then(result => console.log(result))
//     .catch(console.error);
