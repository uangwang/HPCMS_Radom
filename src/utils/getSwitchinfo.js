const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');  // 确保路径和模块正确

const data = [];  // 全局 data 数组

async function getSwitchTrafficInfo() {
    try {
        const authToken = await getAuthToken();

        // 获取主机组信息
        const groupsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid', 'name'],
                filter: {
                    name: '交换机'  // 过滤组名为“交换机”
                }
            },
            auth: authToken,
            id: 1
        });

        const groups = groupsResponse.data.result;
        const switchGroup = groups[0]; // 假设“交换机”组只有一个，取第一个

        if (!switchGroup) {
            throw new Error('未找到名为“交换机”的主机组');
        }

        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                groupids: switchGroup.groupid
            },
            auth: authToken,
            id: 1
        });

        const hosts = hostsResponse.data.result;

        let totalUplinkTraffic = 0;
        let totalDownlinkTraffic = 0;

        for (const host of hosts) {
            // 获取主机的上行流量和下行流量
            const trafficResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        name: '交换机总上行流量'
                    }
                },
                auth: authToken,
                id: 1
            });

            const uplinkItem = trafficResponse.data.result.find(item => item.name === '交换机总上行流量');
            const downlinkItemResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: host.hostid,
                    search: {
                        name: '交换机总下行流量'
                    }
                },
                auth: authToken,
                id: 1
            });

            const downlinkItem = downlinkItemResponse.data.result.find(item => item.name === '交换机总下行流量');

            if (uplinkItem) {
                const uplinkValue = parseFloat(uplinkItem.lastvalue) || 0;
                totalUplinkTraffic += uplinkValue;
            }

            if (downlinkItem) {
                const downlinkValue = parseFloat(downlinkItem.lastvalue) || 0;
                totalDownlinkTraffic += downlinkValue;
            }
        }

        totalUplinkTraffic = parseFloat((totalUplinkTraffic/1000000000).toFixed(2))
        totalDownlinkTraffic = parseFloat((totalDownlinkTraffic/1000000000).toFixed(2))

        // 将总上行流量和总下行流量存储到 data 数组
        data.push(totalUplinkTraffic, totalDownlinkTraffic);
        // console.log(data)

        return [totalUplinkTraffic, totalDownlinkTraffic];
    } catch (error) {
        console.error('获取交换机流量信息时出错:', error);
        throw error;
    }
}

// 导出函数和 data 数组
module.exports = {
    getSwitchTrafficInfo,
    data
};

// getSwitchTrafficInfo();
