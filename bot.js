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
        name: 'ATERNOS_SESSION',
        value: process.env.ATERNOS_COOKIE,
        domain: '.aternos.org',
        path: '/'
    });

    // 前往伺服器控制面板
    console.log('前往伺服器控制面板...');
    await page.goto('https://aternos.org/server/', { waitUntil: 'networkidle2' });

    // 額外等待 5 秒，讓頁面上的伺服器狀態與按鈕完整載入
    console.log('等待頁面按鈕載入...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    // 透過更精準的腳本尋找並點擊啟動按鈕
    const clicked = await page.evaluate(() => {
        // 尋找所有按鈕或可點擊元素
        const elements = Array.from(document.querySelectorAll('.server-start-button, button, .btn'));
        const target = elements.find(el => 
            el.offsetParent !== null && 
            (el.textContent.includes('啟動') || el.textContent.includes('Start'))
        );
        
        if (target) {
            target.click();
            return true;
        }
        return false;
    });

    if (clicked) {
        console.log('✅ 成功觸發開機按鈕！');
    } else {
        console.log('❌ 找不到開機按鈕，可能伺服器已經在開機、排隊中，或是 Cookie 失效。');
    }

    // 保留畫面 5 秒確認指令送出
    await new Promise(resolve => setTimeout(resolve, 5000));
    await browser.close();
}

startAternos();
