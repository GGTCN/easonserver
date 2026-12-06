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

    // 等待網頁完全載入
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 嘗試多種方式尋找並點擊開機按鈕
    try {
        console.log('尋找開機按鈕中...');
        
        // 透過按鈕文字（啟動 / Start）來尋找
        const clicked = await page.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('div, button, a'));
            const startBtn = buttons.find(el => el.innerText && (el.innerText.includes('啟動') || el.innerText.includes('Start')) && el.offsetParent !== null);
            if (startBtn) {
                startBtn.click();
                return true;
            }
            return false;
        });

        if (clicked) {
            console.log('成功點擊開機按鈕！');
        } else {
            console.log('未找到開機按鈕，可能伺服器已經在開機中、排隊中，或是已開機。');
        }
    } catch (e) {
        console.log('點擊過程發生錯誤：', e);
    }

    // 等待 5 秒讓指令送出後關閉
    await new Promise(resolve => setTimeout(resolve, 5000));
    await browser.close();
}

startAternos();
