const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');  // 导入 getAuthToken 和 ZABBIX_API_URL

const data = [];  // 在全局范围内定义 data 数组
const result = [];

async function getCPUInfoByGroup() {
    try {
        const authToken = await getAuthToken();

        // 获取所有群组信息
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
        const groupCpuUtilization = {};

        data.length = 0;  // 清空 data 数组

        for (const group of groups) {
            // 获取群组下的所有主机
            const hostsResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'host.get',
                params: {
                    groupids: group.groupid,
                    output: ['hostid', 'name']
                },
                auth: authToken,
                id: 1
            });

            const hosts = hostsResponse.data.result;
            let totalCpuUtilization = 0;
            let count = 0;

            for (const host of hosts) {
                // 查询每台主机的 CPU 利用率数据
                const cpuResponse = await axios.post(ZABBIX_API_URL, {
                    jsonrpc: '2.0',
                    method: 'item.get',
                    params: {
                        output: ['itemid', 'name', 'lastvalue'],
                        hostids: host.hostid,
                        search: {
                            key_: 'system.cpu.util'
                        },
                        sortfield: 'name'
                    },
                    auth: authToken,
                    id: 1
                });

                const cpuInfo = cpuResponse.data.result.reduce((acc, item) => {
                    acc[item.name] = parseFloat(item.lastvalue) || 0;
                    return acc;
                }, {});

                // 计算每个主机的 CPU 使用率
                const cpuUtilization = parseFloat(cpuInfo['CPU utilization']) || 0;
                totalCpuUtilization += cpuUtilization;
                count++;

                // 将主机的群组、名称和 CPU 利用率添加到 data 数组
                data.push({
                    group: group.name,
                    host: host.name,
                    value: cpuUtilization
                });
                console.log(data)
            }



            // 计算该组的平均 CPU 使用率
            groupCpuUtilization[group.name] = count > 0 ? (totalCpuUtilization / count).toFixed(2) : 0;
        }
        const result = Object.values(
            data.reduce((acc,obj)=>{
                const group = obj.group;
                if(!acc[group]){
                    acc[group] = {name:group,totalValue:0,hostSet:new Set()};}
                // 累加
                acc[group].totalValue += obj.value;
                acc[group].hostSet.add(obj.host);
                return acc;
            },{})
        ).map(groupData=>({
                name:groupData.name,
                value:parseFloat(groupData.totalValue/groupData.hostSet.size).toFixed(2)
        }
        ));

        this.data = result;

        // console.log(result)
        return groupCpuUtilization;
    } catch (error) {
        console.error('获取 CPU 信息时出错:', error);
        throw error;
    }
}

function printSortedGroupAverageCPUUtilization(groupCpuUtilization) {
    const sortedGroupUtilization = Object.entries(groupCpuUtilization)
        .sort((a, b) => b[1] - a[1])  // 从大到小排序
        .map(([group, avgUtilization]) => ({ group, avgUtilization }));

    sortedGroupUtilization.forEach(({ group, avgUtilization }) => {
        // console.log(`${group}:${avgUtilization}`);
    });
}

// 调用示例
getCPUInfoByGroup()
    .then(groupCpuUtilization => {
        printSortedGroupAverageCPUUtilization(groupCpuUtilization);
        console.log('Data array:', result);
    })
    .catch(error => console.error(error));

module.exports = {
    getCPUInfoByGroup,
    // printSortedGroupAverageCPUUtilization,
    result,  // 导出 data 数组,
    data
};
