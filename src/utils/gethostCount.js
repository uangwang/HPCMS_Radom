const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

async function getHostCount() {
    try {
        // 获取认证令牌
        const authToken = await getAuthToken();

        // 调用 Zabbix API 获取主机数量
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid']
            },
            auth: authToken,
            id: 1
        });

        const hostCount = response.data.result.length;
        // console.log(`Number of hosts: ${hostCount}`);
        return hostCount;
    } catch (error) {
        console.error('Error fetching host count:', error);
        throw error;
    }
}

getHostCount();

module.exports = { getHostCount };
