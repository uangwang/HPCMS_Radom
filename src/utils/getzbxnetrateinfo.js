const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');  // 导入 getAuthToken 和 ZABBIX_API_URL

async function getHosts(authToken) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name']
            },
            auth: authToken,
            id: 1
        });

        return response.data.result;
    } catch (error) {
        console.error('Error getting hosts:', error);
        throw error;
    }
}

async function getNetworkRates(authToken, hostId) {
    try {
        const [responseIn, responseOut] = await Promise.all([
            axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: hostId,
                    search: {
                        key_: 'net.if.in'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            }),
            axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['itemid', 'name', 'lastvalue'],
                    hostids: hostId,
                    search: {
                        key_: 'net.if.out'
                    },
                    sortfield: 'name'
                },
                auth: authToken,
                id: 1
            })
        ]);

        // 调试信息
        // console.log(`主机 ID: ${hostId} - Inbound Items:`, responseIn.data.result);
        // console.log(`主机 ID: ${hostId} - Outbound Items:`, responseOut.data.result);

        const inboundItem = responseIn.data.result.find(item => item.name.includes('Bits received'));
        const outboundItem = responseOut.data.result.find(item => item.name.includes('Bits sent'));

        // 获取对应的 lastvalue
        const inboundLastValue = inboundItem ? (parseFloat(inboundItem.lastvalue) / 1000000).toFixed(2) : 'N/A'; // 从 bps 转换为 Mbps
        const outboundLastValue = outboundItem ? (parseFloat(outboundItem.lastvalue) / 1000000).toFixed(2) : 'N/A'; // 从 bps 转换为 Mbps

        return {
            inbound: inboundLastValue,
            outbound: outboundLastValue
        };
    } catch (error) {
        console.error('Error getting network rates:', error);
        throw error;
    }
}

async function getAllHostsNetworkRates() {
    try {
        const authToken = await getAuthToken();
        const hosts = await getHosts(authToken);
        const networkRates = {};

        let totalInbound = 0;
        let totalOutbound = 0;

        for (const host of hosts) {
            const rates = await getNetworkRates(authToken, host.hostid);
            networkRates[host.name] = rates;

            // 如果 inbound 或 outbound 的值不是 'N/A'，则将其添加到总和中
            if (rates.inbound !== 'N/A') {
                totalInbound += parseFloat(rates.inbound);
            }
            if (rates.outbound !== 'N/A') {
                totalOutbound += parseFloat(rates.outbound);
            }
        }

        // console.log(`Total Inbound: ${totalInbound.toFixed(2)} Mbps`);
        // console.log(`Total Outbound: ${totalOutbound.toFixed(2)} Mbps`);

        return {
            totalInbound: totalInbound.toFixed(2),
            totalOutbound: totalOutbound.toFixed(2)
        };
    } catch (error) {
        console.error('Error getting all hosts network rates:', error);
        throw error;
    }
}

module.exports = {
    getAllHostsNetworkRates,
    getZabbixServerNetworkRates
};


async function getZabbixServerNetworkRates() {
    try {
        const authToken = await getAuthToken();
        const hosts = await getHosts(authToken);
        // 查找 Zabbix 服务器(这里暂时我固定了，根据实际可以修改)
        const zabbixServer = hosts.find(host => host.name === 'Zabbix server');
        if (zabbixServer) {
            const rates = await getNetworkRates(authToken, zabbixServer.hostid);

            return rates;
        } else {
            throw new Error('Zabbix server not found');
        }
    } catch (error) {
        console.error('Error getting Zabbix server network rates:', error);
        throw error;
    }
}

module.exports = {
    getAllHostsNetworkRates, //
    getZabbixServerNetworkRates
};

// 调用
// getZabbixServerNetworkRates().then(rates => console.log(rates)).catch(error => console.error(error));
// getAllHostsNetworkRates().then(rates => console.log(rates)).catch(error => console.error(error));
