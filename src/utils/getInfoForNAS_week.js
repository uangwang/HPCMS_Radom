const axios = require('axios');
const {getAuthToken, ZABBIX_API_URL} = require('./login');

async function getItemsDataForAllHosts() {
    // 定义监控项键值数组
    const itemKeys = [];

    // for (let i = 1; i <= 3; i++) {
    //     itemKeys.push(`ps30${i}_util-W`);  // 使用反引号来定义模板字符串
    //     itemKeys.push(`ps33${i}_util-W`);  // 使用反引号来定义模板字符串
    //     itemKeys.push(`ps40${i}_util-W`);  // 使用反引号来定义模板字符串
    //     itemKeys.push(`ps50${i}_util-W`);  // 使用反引号来定义模板字符串

    // }

    for (let i = 1; i <= 53; i++) {
        if( i < 10 ){
            itemKeys.push(`ps30${i}_util-W`);
            itemKeys.push(`ps40${i}_util-W`);
            itemKeys.push(`ps50${i}_util-W`);
        }else{
            itemKeys.push(`ps3${i}_util-W`);
            itemKeys.push(`ps4${i}_util-W`);
            itemKeys.push(`ps5${i}_util-W`);
        }
    }

    itemKeys.push('ps354_util-W','ps355_util-W','ps356_util-W','ps454_util-W','ps455_util-W');


    try {
        // 获取认证令牌
        const authToken = await getAuthToken();

        // 获取所有主机列表
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
            },
            auth: authToken,
            id: 1,
        });

        const hosts = hostsResponse.data.result;

        // 初始化结果数组
        const result = [];

        // 遍历每个主机
        for (const host of hosts) {
            // 获取该主机的指定监控项数据
            const itemResponse = await axios.post(ZABBIX_API_URL, {
                jsonrpc: '2.0',
                method: 'item.get',
                params: {
                    output: ['key_', 'lastvalue'],
                    hostids: host.hostid,
                    filter: {key_: itemKeys},
                },
                auth: authToken,
                id: 2,
            });

            const items = itemResponse.data.result;

            // 如果该主机包含指定的监控项键值，则处理
            if (items.length > 0) {
                items.forEach(item => {
                    if (itemKeys.includes(item.key_)) {
                        // 将符合条件的监控项数据添加到结果数组
                        result.push({
                            [item.key_]: item.lastvalue
                        });
                    }
                });
            }
        }

        result.sort((a, b) => {
            const valueA = Object.values(a)[0];
            const valueB = Object.values(b)[0];
            return valueB - valueA;
        });

        return result;
    } catch (error) {
        console.error('Error fetching items data:', error);
    }
}

module.exports = {getItemsDataForAllHosts};

// 使用示例
// getItemsDataForAllHosts()
//     .then(result => console.log(result))
//     .catch(error => console.error(error));

// const axios = require('axios');
// const { getAuthToken, ZABBIX_API_URL } = require('./login');
//
// async function getItemsDataForAllHosts() {
//     // 定义监控项名称数组
//     const itemNames = [];
//
//     for (let i = 1; i <= 3; i++) {
//         itemNames.push(`ps300-2019-ps30${i}使用率`);
//     }
//
//     try {
//         // 获取认证令牌
//         const authToken = await getAuthToken();
//
//         // 获取所有主机列表
//         const hostsResponse = await axios.post(ZABBIX_API_URL, {
//             jsonrpc: '2.0',
//             method: 'host.get',
//             params: {
//                 output: ['hostid', 'name'],
//             },
//             auth: authToken,
//             id: 1,
//         });
//
//         const hosts = hostsResponse.data.result;
//
//         // 初始化结果数组
//         const result = [];
//
//         // 遍历每个主机
//         for (const host of hosts) {
//             // 获取该主机的指定监控项数据
//             const itemResponse = await axios.post(ZABBIX_API_URL, {
//                 jsonrpc: '2.0',
//                 method: 'item.get',
//                 params: {
//                     output: ['name', 'lastvalue'],
//                     hostids: host.hostid,
//                     filter: { name: itemNames },
//                 },
//                 auth: authToken,
//                 id: 2,
//             });
//
//             const items = itemResponse.data.result;
//
//             // 如果该主机包含指定的监控项名称，则处理
//             if (items.length > 0) {
//                 items.forEach(item => {
//                     if (itemNames.includes(item.name)) {
//                         // 将符合条件的监控项数据添加到结果数组
//                         result.push({
//                             [item.name]: item.lastvalue
//                         });
//                     }
//                 });
//             }
//         }
//
//         result.sort((a, b) => {
//             const valueA = Object.values(a)[0];
//             const valueB = Object.values(b)[0];
//             return valueB - valueA;
//         });
//
//         return result;
//     } catch (error) {
//         console.error('Error fetching items data:', error);
//     }
// }
//
// module.exports = { getItemsDataForAllHosts };
//
// // 使用示例
// getItemsDataForAllHosts()
//     .then(result => console.log(result))
//     .catch(error => console.error(error));

