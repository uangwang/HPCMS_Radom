const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getPowerInfoByGroup() {
    let AllPower;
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
        const groupPowerInfo = {};

        for (const host of hosts) {
            const powerResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        name: 'Total_Power'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            });

            // 检查是否找到匹配的监控项
            if (powerResponse.data.result.length > 0) {
                const powerItem = powerResponse.data.result[0];
                const powerUtilization = parseFloat(powerItem.lastvalue) || 0;

                const groupName = host.groups[0].name;

                if (!groupPowerInfo[groupName]) {
                    groupPowerInfo[groupName] = 0;
                }

                groupPowerInfo[groupName] += powerUtilization;
            }


        }

        // 将结果转换为数组，包含所有有用电量数据的群组
        const result = Object.entries(groupPowerInfo).map(([group, totalPower]) => ({
            name: group,
            value: totalPower.toFixed(2)
        }));

        result.sort((a,b) => parseFloat(b.value)-parseFloat(a.value));

        const AllPower = result.reduce((sum,item)=> sum + parseFloat(item.value),0);
        result.push({name:"总值",value: Math.round(AllPower)}) // 四舍五入总值取整

        // console.log(AllPower)
        //
        // console.log(result)
        return result;
    } catch (error) {
        console.error('获取用电量信息时出错:', error);
        throw error;
    }
}

function printGroupPowerUtilization(groupPowerArray) {
    groupPowerArray.forEach(({ name, value }) => {
        // console.log(`${name}: ${value}`);
    });
}

// 调用示例
// getPowerInfoByGroup()
//     .then(groupPowerArray => {
//         printGroupPowerUtilization(groupPowerArray);
//     })
//     .catch(error => console.error(error));

module.exports = {
    getPowerInfoByGroup,
    printGroupPowerUtilization
};

// getPowerInfoByGroup()
