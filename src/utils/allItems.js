const axios = require('axios');

// Zabbix API 配置
const ZABBIX_API_URL = 'http://192.168.75.129/zabbix/api_jsonrpc.php';
const USERNAME = 'Admin';
const PASSWORD = 'zabbix';

// 获取认证令牌
async function getAuthToken() {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'user.login',
            params: {
                user: USERNAME,
                password: PASSWORD
            },
            id: 1
        });
        console.log('Auth Token Response:', response.data); // 打印响应以调试
        return response.data.result;
    } catch (error) {
        console.error('Error fetching auth token:', error);
    }
}

// 获取所有监控项
async function getAllItems(authToken) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'item.get',
            params: {
                output: ['itemid', 'name', 'key_', 'hostid'],
            },
            headers: {
                'Content-Type': 'application/json'
            },
            data: {
                auth: authToken,
                id: 2
            }
        });
        console.log('Items Response:', response.data); // 打印响应以调试
        return response.data.result;
    } catch (error) {
        console.error('Error fetching items:', error);
    }
}

// 主程序
(async () => {
    try {
        const authToken = await getAuthToken();
        if (authToken) {
            const items = await getAllItems(authToken);
            console.log('All Items:', items);
        }
    } catch (error) {
        console.error('Error in main execution:', error);
    }
})();
