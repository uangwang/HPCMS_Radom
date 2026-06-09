const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

/**
 * 获取指定群组内的主机 ID 列表
 * @param {string} authToken 认证令牌
 * @param {string} groupName 主机群组名称
 * @returns {Promise<string[]>} 主机 ID 列表
 */
async function getHostIds(authToken, groupName = '交换机') {
    try {
        // 获取主机群组 ID
        const groupResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid'],
                filter: {
                    name: groupName
                }
            },
            id: 1,
            auth: authToken
        });

        const group = groupResponse.data.result[0];
        if (!group) {
            throw new Error(`未找到名为"${groupName}"的主机群组`);
        }

        const groupId = group.groupid;

        // 获取属于该群组的主机列表
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                groupids: groupId,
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
 * 获取指定群组内的主机数量及状态
 * @param {string} authToken 认证令牌
 * @param {string} groupName 主机群组名称
 * @returns {Promise<object>} 主机数量信息
 */
async function getHostCount(authToken, groupName = '交换机') {
    try {
        // 获取主机群组 ID
        const groupResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid'],
                filter: {
                    name: groupName
                }
            },
            id: 1,
            auth: authToken
        });

        const group = groupResponse.data.result[0];
        if (!group) {
            throw new Error(`未找到名为"${groupName}"的主机群组`);
        }

        const groupId = group.groupid;

        // 获取属于该群组的主机列表及其状态
        const hostResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'status'],
                groupids: groupId
            },
            id: 2,
            auth: authToken
        });

        const hosts = hostResponse.data.result;
        const normalHosts = hosts.filter(host => host.status === '0'); // 正常状态
        const warningHosts = hosts.filter(host => host.status !== '0'); // 警告状态

        return {
            normalHostCount: normalHosts.length, // 正常
            warningHostCount: warningHosts.length, // 停用
            totalHostCount: hosts.length // 总主机数量
        };
    } catch (error) {
        console.error('获取主机数量失败：', error);
        throw new Error('获取主机数量失败');
    }
}

/**
 * 获取指定群组内的主机数量信息
 * @param {string} groupName 主机群组名称
 * @returns {Promise<object>} 主机数量信息
 */
export async function fetchHostCount(groupName = '交换机') {
    try {
        const authToken = await getAuthToken();
        return await getHostCount(authToken, groupName);
    } catch (error) {
        console.error('获取主机数量信息失败：', error);
        throw new Error('获取主机数量信息失败');
    }
}

/**
 * 获取指定群组内的第一个主机 ID
 * @param {string} groupName 主机群组名称
 * @returns {Promise<string>} 主机 ID
 */
export async function fetchFirstHostId(groupName = '交换机') {
    try {
        const authToken = await getAuthToken();
        return await getHostIds(authToken, groupName);
    } catch (error) {
        console.error('获取第一个主机 ID 失败：', error);
        throw new Error('获取第一个主机 ID 失败');
    }
}
