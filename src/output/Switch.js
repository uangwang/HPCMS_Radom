const axios = require('axios');
const fs = require('fs');

// Zabbix API配置
const zabbixUrl = 'http://192.168.124.119/zabbix/api_jsonrpc.php';
const zabbixUser = 'Admin';
const zabbixPassword = 'zabbix';

// 输入的主机名
const hostname = 'VSP8608';

// 获取Zabbix API的Token
async function getAuthToken() {
    const response = await axios.post(zabbixUrl, {
        jsonrpc: '2.0',
        method: 'user.login',
        params: {
            user: zabbixUser,
            password: zabbixPassword
        },
        id: 1,
        auth: null
    });

    return response.data.result;
}

// 获取指定主机的所有监控项
async function getItems(authToken, hostName) {
    const response = await axios.post(zabbixUrl, {
        jsonrpc: '2.0',
        method: 'item.get',
        params: {
            output: ['key_'], // 只获取key_字段
            host: hostName,
            search: {
                key_: 'net.if.out[' // 上下行修改处
            }
        },
        id: 2,
        auth: authToken
    });

    return response.data.result;
}

// 将监控项键值写入txt文件
function writeKeysToFile(hostName, items) {
    const keys = items.map(item => `last("${hostName}:${item.key_}")`).join('+');
    const content = `(${keys})`;

    fs.writeFileSync('output.txt', content);
}

async function main() {
    try {
        const authToken = await getAuthToken();
        const items = await getItems(authToken, hostname);
        writeKeysToFile(hostname, items);
        console.log('数据已写入output.txt文件中');
    } catch (error) {
        console.error('出现错误:', error);
    }
}

main();
