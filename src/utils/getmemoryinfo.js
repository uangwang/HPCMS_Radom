const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

const data = [];

async function getMemoryInfoByGroup() {
    try {
        const authToken = await getAuthToken();

        const groupsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid', 'name']
            },
            auth: authToken,
            id: 1
        });

        const groups = groupsResponse.data.result;
        const groupMemoryInfo = {};

        data.length = 0;

        for (const group of groups) {
            if (group.name === 'Zabbix servers') continue;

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
            const memoryValues = [];

            for (const host of hosts) {
                const memoryResponse = await axios.post(ZABBIX_API_URL, {
                    jsonrpc: '2.0',
                    method: 'item.get',
                    params: {
                        output: ['itemid', 'name', 'lastvalue'],
                        hostids: host.hostid,
                        search: {
                            name: 'Memory utilization'
                        },
                        sortfield: 'name'
                    },
                    auth: authToken,
                    id: 1
                });

                // 直接获取匹配的监控项
                if (memoryResponse.data.result.length > 0) {
                    const memoryItem = memoryResponse.data.result[0];  // 获取第一个匹配的监控项
                    const value = parseFloat(memoryItem.lastvalue);
                    if (!isNaN(value)) {
                        memoryValues.push(value);
                    }
                }
            }

            if (memoryValues.length > 0) {
                const averageUtilization = memoryValues.reduce((a, b) => a + b, 0) / memoryValues.length;
                groupMemoryInfo[group.name] = averageUtilization.toFixed(2);

                data.push({
                    name: group.name,
                    value: parseFloat(groupMemoryInfo[group.name])
                });
            }
        }

        return groupMemoryInfo;
    } catch (error) {
        console.error('获取内存信息时出错:', error);
        throw error;
    }
}

function printSortedMemoryUtilization(memoryInfo) {
    const sortedMemoryInfo = Object.entries(memoryInfo).sort((a, b) => b[1] - a[1]);

    sortedMemoryInfo.forEach(([group, value]) => {
        // console.log(`${group}: ${value}`);
    });
}

// 调用示例
// getMemoryInfoByGroup()
//     .then(memoryInfo => {
//         printSortedMemoryUtilization(memoryInfo);
//         console.log('Data array:', data);
//     })
//     .catch(error => console.error(error));

module.exports = {
    getMemoryInfoByGroup,
    printSortedMemoryUtilization,
    data
};

