const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');


async function getHostsByGroup(groupNames) {
    try {
        const authToken = await getAuthToken();

        // 获取主机组信息
        const groupsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'hostgroup.get',
            params: {
                output: ['groupid', 'name'],
                filter: {
                    name: groupNames
                }
            },
            auth: authToken,
            id: 1
        });

        const groups = groupsResponse.data.result;
        // console.log(groups)

        if (groups.length === 0) {
            console.log('未找到指定的主机组。');
            return [];
        }

        const resultArray = [];
        let result = 0;
        for (const group of groups) {
            const hostsResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'host.get',
                params: {
                    output: ['hostid', 'name'],
                    groupids: group.groupid,
                    selectInterfaces: ['ip']
                },
                auth: authToken,
                id: 1
            });

            const hosts = hostsResponse.data.result;


            for (const host of hosts) {
                // 获取内存相关指标
                const memoryItemsResponse = await axios.post(ZABBIX_API_URL, {
                    jsonrpc: '2.0',
                    method: 'item.get',
                    params: {
                        output: ['itemid', 'name', 'lastvalue'],
                        hostids: host.hostid,
                        search: {
                            key_: 'overallUtility'
                        },
                        sortfield: 'name'
                    },
                    auth: authToken,
                    id: 1
                });

                const memoryItems = memoryItemsResponse.data.result;
                // resultArray.push(memoryItems)
                // console.log(memoryItems)
                const num = memoryItems.reduce((acc,curObj)=>{
                    return acc+curObj.lastvalue;
                },0)
                // console.log(num)
                // console.log(typeof num)

                resultArray.push(Number(num*100))



                // const totalMemoryItem = memoryItems.find(item => item.name === 'ps300-2019总容量使用率');
                // 获取lastvalue
                // const lastvalue = Object.values(totalMemoryItem)[2]
                // resultArray.push(parseFloat(lastvalue))
                // console.log(lastvalue)
                // console.log(totalMemoryItem)
            }

        }
        // console.log(result);
        return resultArray;

    } catch (error) {
        console.error('获取主机信息时出错:', error);
        throw error;
    }
}

// 导出获取主机信息的函数
module.exports = {
    getHostsByGroup
};


// 示例调用
getHostsByGroup(['ps300'])
    .then(result => console.log(result))
    .catch(console.error);
