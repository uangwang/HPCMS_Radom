const fs = require('fs');
const path = require('path');

function saveNetworkRates(hostname, inbound, outbound, timestamp) {
    const date = new Date();
    const dateString = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
    const filename = `${dateString}-${hostname}.json`;
    const outputPath = path.join(__dirname, '..','output', filename);

    // 确保输出文件夹存在
    if (!fs.existsSync(path.join(__dirname, '..','output'))) {
        fs.mkdirSync(path.join(__dirname,'..', 'output'));
    }

    let data = {};

    // 尝试读取已有的文件内容
    if (fs.existsSync(outputPath)) {
        const fileContent = fs.readFileSync(outputPath, 'utf8');
        data = JSON.parse(fileContent);
    }

    // 添加新记录
    data[timestamp] = {
        inbound: inbound,
        outbound: outbound
    };

    // 保存到文件
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = saveNetworkRates;
