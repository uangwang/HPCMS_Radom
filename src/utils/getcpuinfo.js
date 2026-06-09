const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

const data = [];

async function getCPUInfoByGroup() {
    try {
        const authToken = await getAuthToken();

        // 获取所有主机及其组信息
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                selectGroups: ['groupid', 'name']
            },
            auth: authToken,
            id: 1
        });

        const hosts = hostsResponse.data.result;
        // console.log(hostsResponse)
        const groupCPUInfo = {};

        data.length = 0;

        for (const host of hosts) {
            // 检查主机是否属于“hmms servers”群组
            const isZabbixServerGroup = host.groups.some(group => (group.name === 'Zabbix servers'));// 这里里面用||筛选
            if (isZabbixServerGroup) {
                // console.log(`跳过群组 "hmms servers" 的主机 ${host.name}`);
                continue; // 跳过属于“hmms servers”群组的主机
            }

            const cpuResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        name: 'CPU utilization'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            });

            // 检查是否找到匹配的监控项
            if (cpuResponse.data.result.length > 0) {
                const cpuItem = cpuResponse.data.result[0];
                const cpuUtilization = parseFloat(cpuItem.lastvalue) || 0;

                const groupName = host.groups[0].name;

                if (!groupCPUInfo[groupName]) {
                    groupCPUInfo[groupName] = { totalUtilization: 0, hostCount: 0 };
                }

                groupCPUInfo[groupName].totalUtilization += cpuUtilization;
                groupCPUInfo[groupName].hostCount += 1;
            } else {
                console.warn(`未找到主机 ${host.name} 的 CPU utilization 项。`);
            }
        }

        for (const group in groupCPUInfo) {
            const avgUtilization = groupCPUInfo[group].totalUtilization / groupCPUInfo[group].hostCount;
            groupCPUInfo[group].averageUtilization = avgUtilization.toFixed(2);

            data.push({
                name: group,
                value: parseFloat(avgUtilization) || 0
            });
        }

        // console.log(data)
        return groupCPUInfo;
    } catch (error) {
        console.error('获取 CPU 信息时出错:', error);
        throw error;
    }
}

function printSortedGroupCPUUtilization(groupCPUInfo) {
    const sortedGroupCPUInfo = Object.entries(groupCPUInfo).sort((a, b) => b[1].averageUtilization - a[1].averageUtilization);

    sortedGroupCPUInfo.forEach(([group, info]) => {
        console.log(`${group}: ${info.averageUtilization}`);
    });
}

// getCPUInfoByGroup()
//     .then(groupCPUInfo => {
//         printSortedGroupCPUUtilization(groupCPUInfo);
//     })
//     .catch(error => console.error(error));

module.exports = {
    getCPUInfoByGroup,
    printSortedGroupCPUUtilization,
    data
};
