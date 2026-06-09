const { getAuthToken, getHosts } = require('./zbxhelper');
const { getNetworkRates } = require('./getzbxnetrate');

const zabbixServers = [
    {
        url: 'http://192.168.75.133/zabbix/api_jsonrpc.php',
        username: 'Admin',
        password: 'zabbix'
    },
    {
        url: 'http://192.168.75.134/zabbix/api_jsonrpc.php',
        username: 'Admin',
        password: 'zabbix'
    },
    // 添加更多的服务器
];

async function processZabbixServers() {
    for (const server of zabbixServers) {
        try {
            const authToken = await getAuthToken(server.url, server.user, server.password);
            const hosts = await getHosts(server.url, authToken);
            for (const host of hosts) {
                const rates = await getNetworkRates(authToken, host.hostid);
                console.log(`Host: ${host.name} - Inbound: ${rates.inbound} Mbps, Outbound: ${rates.outbound} Mbps`);
            }
        } catch (error) {
            console.error(`Error processing server ${server.url}:`, error);
        }
    }
}

processZabbixServers();
