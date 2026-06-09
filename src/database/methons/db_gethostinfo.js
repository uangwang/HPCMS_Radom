const mariadb = require('mariadb');

const pool = mariadb.createPool({
    host: '192.168.75.129',
    user: 'root',
    password: 'zabbix',
    database: 'zabbix',
    connectionLimit: 5
});

async function getFilteredHosts() {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query("SELECT name FROM hosts WHERE name NOT LIKE 'Template%' AND name NOT LIKE 'RabbitMQ%' AND name NOT LIKE '{%' AND name NOT LIKE 'Cisco%'");
        console.log(`主机数量: ${rows.length}`);
        rows.forEach(row => console.log(`主机名: ${row.name}`));
    } catch (err) {
        console.error('查询数据库时发生错误:', err);
    } finally {
        if (conn) conn.end();
        process.exit(); // 在finally块中确保进程退出
    }
}

getFilteredHosts().catch(err => {
    console.error('发生未捕获的错误:', err);
    process.exit(1);
});
