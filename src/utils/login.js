const axios = require('axios');

const ZABBIX_API_URL = 'http://192.168.124.119/zabbix/api_jsonrpc.php';
// const ZABBIX_API_URL = 'http://192.168.75.129/zabbix/api_jsonrpc.php';
const ZABBIX_USER = 'Admin';
const ZABBIX_PASSWORD = 'zabbix';

async function getAuthToken() {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'user.login',
            params: {
                user: ZABBIX_USER,
                password: ZABBIX_PASSWORD
            },
            id: 1
        });

        return response.data.result;
    } catch (error) {
        console.error('获取认证令牌时出错:', error);
        throw error;
    }
}

module.exports = {
    getAuthToken,
    ZABBIX_API_URL  // 导出 ZABBIX_API_URL
};
