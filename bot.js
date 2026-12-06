const puppeteer = require('puppeteer');

async function startAternos() {
    console.log('正在啟動雲端瀏覽器...');
    const browser = await puppeteer.launch({ 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();

    // 先前往 Aternos 網域以寫入 Cookie
    await page.goto('https://aternos.org/', { waitUntil: 'networkidle2' });

    console.log('正在注入登入 Cookie...');
    await page.setCookie({
        name: 'ATERNOS_SESSION', // Aternos 的 Session 識別碼
        value: process.env.ATERNOS_COOKIE,
        domain: '.aternos.org',
        path: '/'
    });

    // 前往伺服器控制面板
    console.log('前往伺服器控制面板...');
    await page.goto('https://aternos.org/server/', { waitUntil: 'networkidle2' });

    // 等待並點擊開機按鈕
    try {
        console.log('尋找開機按鈕中...');
        const startButton = await page.waitForSelector('#start', { timeout: 10000 });
        if (startButton) {
            await startButton.click();
            console.log('成功點擊開機按鈕！');
        }
    } catch (e) {
        console.log('找不到按鈕，可能伺服器已經在開機中、排隊中，或是 Cookie 失效。');
    }

    // 等待 5 秒讓指令送出後關閉
    await new Promise(resolve => setTimeout(resolve, 5000));
    await browser.close();
}

startAternos();
