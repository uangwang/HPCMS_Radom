const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getMemoryAndDiskInfo() {
    let resultArray = [];  // 用于存储主机名、IP地址和磁盘利用率的数组

    try {
        const authToken = await getAuthToken();

        // 获取主机列表
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                selectInterfaces: ['ip']  // 获取主机的IP地址
            },
            auth: authToken,
            id: 1
        });

        const hosts = hostsResponse.data.result;

        for (const host of hosts) {
            // 过滤主机名必须以“nas”开头
            if (!host.name.toLowerCase().startsWith('sky')) {
                continue;
            }

            let usedDiskCapacity = 0;
            let totalDiskCapacity = 0;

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

            // 计算磁盘利用率
            const diskUsagePercent = (usedDiskCapacity / totalDiskCapacity * 100).toFixed(0);

            // 将主机名、IP地址和磁盘利用率添加到结果数组
            resultArray.push({
                hostName: host.name,
                ipAddress: host.interfaces[0].ip,
                diskUsagePercent
            });
        }

        // 对结果数组进行排序，按照磁盘利用率从大到小排序
        resultArray.sort((a, b) => b.diskUsagePercent - a.diskUsagePercent);

        // 返回结果数组
        return resultArray.slice(0,6);

    } catch (error) {
        console.error('获取磁盘信息时出错:', error);
        throw error;
    }
}

// 导出获取最新值的函数
module.exports = {
    getMemoryAndDiskInfo, // 直接导出获取最新数据的函数
};

// 调用函数并打印结果
getMemoryAndDiskInfo().then(result => console.log(result));
