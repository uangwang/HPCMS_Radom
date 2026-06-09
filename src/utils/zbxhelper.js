const axios = require('axios');

async function getAuthToken(ZABBIX_API_URL, ZABBIX_USER, ZABBIX_PASSWORD) {
    try {
        const response = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'user.login',
            params: {
                username: ZABBIX_USER,
                password: ZABBIX_PASSWORD
            },
            id: 1
        });

        return response.data.result;
    } catch (error) {
        console.error('Error getting auth token:', error);
        throw error;
    }
}

async function getHosts(ZABBIX_API_URL, authToken) {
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

module.exports = {
    getAuthToken,
    getHosts
};
