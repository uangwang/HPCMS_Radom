const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

/**
 * 获取主机 ID 列表
 * @param {string} authToken 认证令牌
 * @returns {Promise<string[]>} 主机 ID 列表
 */
async function getHostIds(authToken) {
    try {
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                limit: 1 // 仅获取第一个主机
            },
            id: 2,
            auth: authToken
        });

        const hosts = hostsResponse.data.result;
        return hosts.length > 0 ? hosts[0].hostid : null;
    } catch (error) {
        console.error('获取主机ID失败：', error);
        throw new Error('获取主机ID失败');
    }
}

/**
 * 获取主机数量
 * @param {string} authToken 认证令牌
 * @returns {Promise<object>} 主机数量信息
 */
async function getHostCount(authToken) {
    try {
        const hostResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'status']
            },
            id: 2,
            auth: authToken
        });

        const hosts = hostResponse.data.result;
        const normalHosts = hosts.filter(host => host.status === '0'); // 正常状态
        const warningHosts = hosts.filter(host => host.status !== '0'); // 警告状态

        return {
            normalHostCount: normalHosts.length,
            warningHostCount: warningHosts.length,
            totalHostCount: hosts.length // 总主机数量
        };
    } catch (error) {
        console.error('获取主机数量失败：', error);
        throw new Error('获取主机数量失败');
    }
}

/**
 * 获取主机数量信息
 * @returns {Promise<object>} 主机数量信息
 */
export async function fetchHostCount() {
    try {
        const authToken = await getAuthToken();
        return await getHostCount(authToken);
    } catch (error) {
        console.error('获取主机数量信息失败：', error);
        throw new Error('获取主机数量信息失败');
    }
}

/**
 * 获取第一个主机 ID
 * @returns {Promise<string>} 主机 ID
 */
export async function fetchFirstHostId() {
    try {
        const authToken = await getAuthToken();
        return await getHostIds(authToken);
    } catch (error) {
        console.error('获取第一个主机 ID 失败：', error);
        throw new Error('获取第一个主机 ID 失败');
    }
}
