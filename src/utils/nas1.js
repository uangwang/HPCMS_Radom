const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getDiskUsageForNASGroups() {
    try {
        const authToken = await getAuthToken();

        // 获取群组列表，筛选名称包含 'NAS' 的群组
        const groupsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid', 'name'],
                search: {
                    name: 'NAS'
                }
            },
            auth: authToken,
            id: 1
        });

        const groups = groupsResponse.data.result;

        let resultArray = []; // 用于存储群组名和平均磁盘利用率

        for (const group of groups) {
            // 获取该群组内的所有主机
            const hostsResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'host.get',
                params: {
                    output: ['hostid', 'name'],
                    groupids: group.groupid
                },
                auth: authToken,
                id: 1
            });

            const hosts = hostsResponse.data.result;

            let totalDiskUsagePercent = 0; // 总磁盘使用率
            let hostCount = 0; // 主机数量

            for (const host of hosts) {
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

                let totalDiskCapacity = 0;
                let usedDiskCapacity = 0;

                // 计算磁盘数据
                const totalDiskItems = diskItems.filter(item => item.name.includes('Total space'));
                const usedDiskItems = diskItems.filter(item => item.name.includes('Used space'));

                totalDiskItems.forEach(item => {
                    totalDiskCapacity += parseFloat(item.lastvalue);
                });

                usedDiskItems.forEach(item => {
                    usedDiskCapacity += parseFloat(item.lastvalue);
                });

                if (totalDiskCapacity > 0) {
                    const diskUsagePercent = (usedDiskCapacity / totalDiskCapacity) * 100;
                    totalDiskUsagePercent += diskUsagePercent;
                    hostCount++;
                }
            }

            if (hostCount > 0) {
                const averageDiskUsagePercent = (totalDiskUsagePercent / hostCount).toFixed(2);
                resultArray.push({
                    groupName: group.name,
                    averageDiskUsagePercent
                });
            }
        }

        // 对结果数组进行排序，按照平均磁盘利用率从大到小排序
        resultArray.sort((a, b) => b.averageDiskUsagePercent - a.averageDiskUsagePercent);

        // 返回结果数组
        return resultArray;

    } catch (error) {
        console.error('获取磁盘使用率时出错:', error);
        throw error;
    }
}

// 导出获取磁盘使用率的函数
module.exports = {
    getDiskUsageForNASGroups
};

// 调用函数并打印结果
getDiskUsageForNASGroups().then(result => console.log(result));
