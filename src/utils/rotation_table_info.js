const axios = require('axios');
const { getAuthToken, ZABBIX_API_URL } = require('./login');

// 获取 zbx7 主机的 getrankinfo 监控项数据
async function getGetRankInfoData() {
    try {
        const authToken = await getAuthToken();

        // 获取主机 zbx7 的 hostid
        const hostsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'host.get',
            params: {
                output: ['hostid', 'name'],
                filter: { name: 'zbx7' }  // 只获取名为 zbx7 的主机
            },
            auth: authToken,
            id: 1
        });

        const hosts = hostsResponse.data.result;

        if (hosts.length === 0) {
            console.log('Host zbx7 not found');
            return [];
        }

        const hostId = hosts[0].hostid;

        // 获取监控项 getrankinfo
        const itemsResponse = await axios.post(ZABBIX_API_URL, {
            jsonrpc: '2.0',
            method: 'item.get',
            params: {
                output: ['itemid', 'name', 'lastvalue'],
                hostids: hostId,
                search: { name: 'getrankinfo' }  // 只获取 getrankinfo 监控项
            },
            auth: authToken,
            id: 1
        });

        const items = itemsResponse.data.result;

        if (items.length === 0) {
            console.log('Item getrankinfo not found for host zbx7');
            return [];
        }

        // 获取监控项的 lastvalue
        const getrankinfoItem = items[0];

        if (!getrankinfoItem.lastvalue) {
            console.log('No lastvalue found for getrankinfo item');
            return [];
        }

        const lastvalue = getrankinfoItem.lastvalue.trim();
        // console.log('Lastvalue:', lastvalue);  // 调试输出 lastvalue 内容

        // 以换行符分割数据
        const lastvalueArray = lastvalue.split(/\r?\n/).map(item => item.trim()).filter(item => item !== '');
        // console.log('Lastvalue array:', lastvalueArray);  // 调试输出分割后的数组

        // 调用切片方法处理数据
        const slicedData = sliceLastValue(lastvalueArray);
        // console.log('Sliced Data:', slicedData);  // 调试输出切片后的数据

        // 返回切片数据，传递给 Vue 组件
        return slicedData;

    } catch (error) {
        console.error('Error fetching getrankinfo data:', error);
        return [];
    }
}

// 切片方法：将每个元素按空格分割，并返回格式化结果
function sliceLastValue(lastvalueArray) {
    return lastvalueArray.map(item => {
        // 去除多余的空格并切割
        const parts = item.trim().split(/\s+/);  // 使用正则处理多个空格

        if (parts.length >= 3) {
            return [parts[0], parts[1], parts.slice(2).join(' ')];  // 确保格式正确
        }
        return [];  // 如果格式不匹配，返回空数组
    }).filter(item => item.length > 0);  // 过滤掉空数组
}

// 导出获取数据和切片方法
module.exports = {
    getGetRankInfoData, // 直接导出获取数据的函数
    sliceLastValue      // 导出切片方法
};

// 调用函数并打印结果
// getGetRankInfoData().then(result => console.log(result));
