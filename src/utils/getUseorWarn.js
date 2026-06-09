const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

// 获取主机信息并计算主机数量
async function getHostStats() {
    try {
        // 获取认证令牌
        const authToken = await getAuthToken();

        // 请求主机信息
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'status'],
                // 你可以在这里增加过滤条件，例如：filter: {status: 0} 来过滤特定状态的主机
            },
            auth: authToken,
            id: 2
        });

        const hosts = response.data.result;

        // 计算主机状态
        const totalHosts = hosts.length;
        const enabledHosts = hosts.filter(host => host.status === '0').length; // 0: 在用状态
        const disabledHosts = hosts.filter(host => host.status === '1').length; // 1: 停用状态

        // console.log(totalHosts,enabledHosts,disabledHosts)

        return {
            totalHosts,
            enabledHosts,
            disabledHosts
        };
    } catch (error) {
        console.error('Error fetching host stats:', error);
        throw error;
    }
}

// 导出主机统计信息
module.exports = {
    getHostStats
};

