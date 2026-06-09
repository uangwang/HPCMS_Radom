const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

const data = [];

async function getGPUInfoByGroup() {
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
        const groupGPUInfo = {};

        data.length = 0;

        for (const host of hosts) {
            // 检查主机是否属于“Zabbix servers”群组
            const isZabbixServerGroup = host.groups.some(group => group.name === 'Zabbix servers');
            if (isZabbixServerGroup) {
                // console.log(`跳过群组 "hmms servers" 的主机 ${host.name}`);
                continue; // 跳过属于“hmms servers”群组的主机
            }

            const gpuResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        name: 'GPU utilization'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            });

            // 检查是否找到匹配的监控项
            if (gpuResponse.data.result.length > 0) {
                const gpuItem = gpuResponse.data.result[0];
                const gpuUtilization = parseFloat(gpuItem.lastvalue) || 0;

                const groupName = host.groups[0].name;

                if (!groupGPUInfo[groupName]) {
                    groupGPUInfo[groupName] = { totalUtilization: 0, hostCount: 0 };
                }

                groupGPUInfo[groupName].totalUtilization += gpuUtilization;
                groupGPUInfo[groupName].hostCount += 1;
            } else {
                // console.warn(`未找到主机 ${host.name} 的 GPU utilization 项。`);
            }
        }

        for (const group in groupGPUInfo) {
            const avgUtilization = groupGPUInfo[group].totalUtilization / groupGPUInfo[group].hostCount;
            groupGPUInfo[group].averageUtilization = avgUtilization.toFixed(2);

            data.push({
                name: group,
                value: parseFloat(avgUtilization) || 0
            });
        }

        // console.log(data)
        return groupGPUInfo;
    } catch (error) {
        console.error('获取 GPU 信息时出错:', error);
        throw error;
    }
}

function printSortedGroupGPUUtilization(groupGPUInfo) {
    const sortedGroupGPUInfo = Object.entries(groupGPUInfo).sort((a, b) => b[1].averageUtilization - a[1].averageUtilization);

    sortedGroupGPUInfo.forEach(([group, info]) => {
        console.log(`${group}: ${info.averageUtilization}`);
    });
}

// getGPUInfoByGroup()
//     .then(groupGPUInfo => {
//         printSortedGroupGPUUtilization(groupGPUInfo);
//     })
//     .catch(error => console.error(error));

module.exports = {
    getGPUInfoByGroup,
    printSortedGroupGPUUtilization,
    data
};


