const mariadb = require('mariadb');
const fs = require('fs');
const path = require('path');


const pool = mariadb.createPool({
    host: '192.168.75.129',
    user: 'root',
    password: 'zabbix',
    database: 'zabbix',
    connectionLimit: 5
});

async function getHourlyNetworkRates() {
    let connection;
    let totalInbound = 0;
    let totalOutbound = 0;
    let hostCount = 0;
    try {
        connection = await pool.getConnection();

        // 获取所有监控项的 itemid 和 hostid，排除特定名称的主机
        const itemQuery = `
            SELECT i.itemid, i.hostid, i.name, h.host
            FROM items i
                     JOIN hosts h ON i.hostid = h.hostid
            WHERE i.name IN ('Interface ens33: Bits received', 'Interface ens33: Bits sent')
              AND h.host NOT LIKE 'Template%'
              AND h.host NOT LIKE 'RabbitMQ%'
              AND h.host NOT LIKE '{%'
              AND h.host NOT LIKE 'Cisco%'
        `;

        // 查询监控项
        const items = await connection.query(itemQuery);

        if (!Array.isArray(items)) {
            throw new Error('Query result is not an array.');
        }

        // 分组处理监控项和主机名
        const groupedItems = items.reduce((acc, item) => {
            const { hostid, name, host } = item;
            if (!acc[hostid]) acc[hostid] = { inbound: null, outbound: null, hostname: host };
            if (name === 'Interface ens33: Bits received') acc[hostid].inbound = item.itemid;
            if (name === 'Interface ens33: Bits sent') acc[hostid].outbound = item.itemid;
            return acc;
        }, {});

        // 获取当前日期时间
        const now = new Date();
        const startTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} 00:00:00`;
        const endTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} 23:59:59`;

        for (const [hostid, items] of Object.entries(groupedItems)) {
            const { inbound, outbound, hostname } = items;

            if (inbound && outbound) {
                const [inboundData, outboundData] = await Promise.all([
                    connection.query(
                        `SELECT value
                         FROM history_uint
                         WHERE itemid = ?
                           AND clock >= UNIX_TIMESTAMP(?)
                           AND clock <= UNIX_TIMESTAMP(?)`,
                        [inbound.toString(), startTime, endTime]
                    ),
                    connection.query(
                        `SELECT value
                         FROM history_uint
                         WHERE itemid = ?
                           AND clock >= UNIX_TIMESTAMP(?)
                           AND clock <= UNIX_TIMESTAMP(?)`,
                        [outbound.toString(), startTime, endTime]
                    )
                ]);

                // 计算24小时的平均进站和出站速率
                const averageInbound = inboundData.length > 0 ? inboundData.reduce((sum, record) => sum + (isNaN(parseFloat(record.value)) ? 0 : parseFloat(record.value)), 0) / inboundData.length : 0;
                const averageOutbound = outboundData.length > 0 ? outboundData.reduce((sum, record) => sum + (isNaN(parseFloat(record.value)) ? 0 : parseFloat(record.value)), 0) / outboundData.length : 0;

                totalInbound += averageInbound;
                totalOutbound += averageOutbound;
                hostCount++;

                const result = {
                    hostname: hostname,
                    averageRates: {
                        inbound: averageInbound.toFixed(2),
                        outbound: averageOutbound.toFixed(2)
                    }
                };

                console.log(`Average data for Hostname ${hostname} (Host ID: ${hostid}):`);
                console.log(JSON.stringify(result, null, 2));
            }
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }

    const averageInbound = ((totalInbound / hostCount)/1000).toFixed(2);
    const averageOutbound = ((totalOutbound / hostCount)/1000).toFixed(2);

    console.log(`Total Average Inbound: ${averageInbound}`);
    console.log(`Total Average Outbound: ${averageOutbound}`);
    // Check if the output directory exists, if not, create it
    const outputDir = path.join(__dirname, '..', 'output');
    if (!fs.existsSync(outputDir)){
        fs.mkdirSync(outputDir);
    }

    const resultString = `日平均上行速率：${averageInbound}, 日平均下行速率：${averageOutbound}`;
    fs.writeFileSync(path.join(outputDir, 'dayboundresult.txt'), resultString);

    return [averageOutbound, averageInbound];
}

// 执行函数
getHourlyNetworkRates().then(averageRates => {
    console.log('Final 24-Average Rates:', averageRates);
    process.exit(0); // 这里再结束程序
});

module.exports = {getHourlyNetworkRates}
