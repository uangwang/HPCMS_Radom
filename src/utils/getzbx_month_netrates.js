const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login'); // 导入 getAuthToken 和 ZABBIX_API_URL

// 获取群组ID
async function getGroupIdByName(authToken, groupName) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid'],
                filter: {
                    name: groupName
                }
            },
            auth: authToken,
            id: 1
        });

        return response.data.result.length > 0 ? response.data.result[0].groupid : null;
    } catch (error) {
        console.error('Error getting group ID:', error.response ? error.response.data : error.message);
        throw error;
    }
}

// 获取群组内的主机列表
async function getHostsByGroup(authToken, groupId) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                groupids: groupId
            },
            auth: authToken,
            id: 1
        });

        return response.data.result;
    } catch (error) {
        console.error('Error getting hosts:', error.response ? error.response.data : error.message);
        throw error;
    }
}

// 获取特定监控项的值
async function getItemValueByName(authToken, hostId, itemName) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'item.get',
            params: {
                output: ['itemid', 'lastvalue'],
                hostids: hostId,
                filter: {
                    name: itemName
                }
            },
            auth: authToken,
            id: 1
        });

        if (response.data.result.length > 0) {
            return parseFloat(response.data.result[0].lastvalue) || 0;
        }
        return 0;
    } catch (error) {
        console.error(`Error getting item value for ${itemName}:`, error.response ? error.response.data : error.message);
        throw error;
    }
}

// 获取群组内所有主机的“上行月均值”和“下行月均值”
async function getAllHostsMonthlyRates() {
    try {
        const authToken = await getAuthToken();
        const groupName = '交换机'; // 群组名称
        const groupId = await getGroupIdByName(authToken, groupName);

        if (!groupId) {
            console.error(`Group "${groupName}" not found.`);
            return;
        }

        const hosts = await getHostsByGroup(authToken, groupId);
        let totalUpRate = 0;
        let totalDownRate = 0;

        // 统计主机数量
        const hostCount = hosts.length;
        if (hostCount === 0) {
            console.log(`群组 "${groupName}" 中没有找到主机.`);
            return;
        }

        for (const host of hosts) {
            const upRate = await getItemValueByName(authToken, host.hostid, '上行月均值');
            const downRate = await getItemValueByName(authToken, host.hostid, '下行月均值');

            totalUpRate += upRate;
            totalDownRate += downRate;
        }

        // 计算平均值
        const avgUpRate = (totalUpRate / hostCount).toFixed(2);
        const avgDownRate = (totalDownRate / hostCount).toFixed(2);

        // 转换为GB单位
        const avgUpRateGB = parseFloat((avgUpRate / 1_000_000_000).toFixed(2));
        const avgDownRateGB = parseFloat((avgDownRate / 1_000_000_000).toFixed(2));

        // console.log(`群组 "${groupName}" 的平均上行月均值 (GB): ${avgUpRateGB}`);
        // console.log(`群组 "${groupName}" 的平均下行月均值 (GB): ${avgDownRateGB}`);

        return [avgUpRateGB, avgDownRateGB];
    } catch (error) {
        console.error('Error getting monthly rates for all hosts:', error.response ? error.response.data : error.message);
        throw error;
    }
}

// 导出模块
module.exports = {
    getAllHostsMonthlyRates
};

// 调用示例
// getAllHostsMonthlyRates().then(rates => console.log(rates)).catch(error => console.error(error));
