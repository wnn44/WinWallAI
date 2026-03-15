// winwallai.js - AI Wallpaper Generator for Windows
// Usage: npm install puppeteer && node winwallai.js

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const OUTPUT = path.join(os.homedir(), 'Pictures', 'WinWallAI');

const PROMPTS = [
    "mountain sunset landscape, oil painting",
    "Japanese cherry blossom garden, watercolor",
    "snowy cabin northern lights, digital art",
    "tropical beach palm trees, photorealistic",
    "enchanted forest fireflies, fantasy art",
    "cyberpunk city neon lights, cinematic",
    "countryside wildflowers, impressionist",
    "starry night desert Milky Way",
    "autumn forest foggy morning",
    "red fox snowy forest wildlife",
    "castle hilltop dusk gothic",
    "lavender fields Provence sunset",
    "Northern Lights fjord reflections",
    "Tokyo night cherry blossoms lanterns",
    "Alps snow village Christmas",
];

function setWallpaper(imagePath) {
    if (process.platform !== 'win32') {
        console.log('⚠️ Wallpaper setting only works on Windows');
        return false;
    }
    
    const absPath = path.resolve(imagePath);
    const scriptPath = path.join(__dirname, 'setwallpaper.ps1');
    
    try {
        // Copy to a simple temporary file name to avoid issues with special chars or paths
        const tempWallpaperName = 'current_wallpaper.jpg';
        const tempWallpaperPath = path.join(os.tmpdir(), tempWallpaperName);
        fs.copyFileSync(absPath, tempWallpaperPath);
        
        // Call external PowerShell script with elevated privileges
        // stdio: 'inherit' will show PowerShell script output in the main console
        execSync(`powershell -ExecutionPolicy Bypass -File "${scriptPath}" -imagePath "${tempWallpaperPath}"`, {
            stdio: 'inherit',
            timeout: 20000 // Increased timeout for PowerShell script
        });
        return true;
    } catch (e) {
        console.log(`
❌ Failed to set wallpaper automatically. Error:`);
        console.log(e.message);
        console.log(`
   ➡️ Try running your command prompt/powershell as Administrator.
   ➡️ Manually set wallpaper: ${absPath}`);
        return false;
    }
}

async function acceptCookies(page) {
    const cookieSelectors = [
        'button:has-text("Accept")',
        'button:has-text("Accept All")',
        'button:has-text("I Accept")',
        'button:has-text("Agree")',
        'button:has-text("OK")',
        'button:has-text("Принять")',
        'button:has-text("Согласен")',
    ];
    
    for (const selector of cookieSelectors) {
        try {
            const btn = await page.$(selector);
            if (btn) {
                await btn.click();
                console.log('  Clicked cookie consent');
                await new Promise(r => setTimeout(r, 1000));
                return;
            }
        } catch (e) {}
    }
    
    try {
        await page.evaluate(() => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                const text = btn.textContent.toLowerCase();
                if (text.includes('accept') || text.includes('agree') || text.includes('ok') || 
                    text.includes('принять') || text.includes('согласен')) {
                    btn.click();
                }
            }
        });
    } catch (e) {}
}

async function main() {
    console.log('🎨 WinWallAI - AI Wallpaper Generator\n');
    
    fs.mkdirSync(OUTPUT, { recursive: true });
    const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    console.log(`Prompt: ${prompt}\n`);
    
    console.log('Starting browser...');
    const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });
        
        console.log('Opening FreeGen...');
        await page.goto('https://freegen.app', { waitUntil: 'networkidle2', timeout: 30000 });
        
        console.log('Checking for cookie consent...');
        await acceptCookies(page);
        
        console.log('Entering prompt...');
        await page.waitForSelector('textarea', { timeout: 10000 });
        await page.type('textarea', prompt);
        await new Promise(r => setTimeout(r, 500));
        
        console.log('Clicking Generate...');
        const clicked = await page.evaluate(() => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                const text = btn.textContent.toLowerCase();
                if (text.includes('generate') || text.includes('create')) {
                    btn.click();
                    return 'clicked: ' + btn.textContent.trim();
                }
            }
            return 'no button found';
        });
        console.log('  ' + clicked);
        
        console.log('Waiting for image (up to 60s)...');
        let imgData = null;
        for (let i = 0; i < 12; i++) {
            await new Promise(r => setTimeout(r, 5000));
            console.log(`  ${(i+1)*5}s / 60s...`);
            
            imgData = await page.evaluate(() => {
                const imgs = document.querySelectorAll('img');
                for (const img of imgs) {
                    if (img.src && img.src.startsWith('data:image') && img.naturalWidth > 300) {
                        return img.src;
                    }
                }
                return null;
            });
            
            if (imgData) {
                console.log('  ✅ Image found!');
                break;
            }
        }
        
        if (!imgData) {
            console.log('❌ ERROR: No image found');
            await page.screenshot({ path: path.join(OUTPUT, 'debug.png'), fullPage: true });
            return;
        }
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
        const filename = `wallpaper_${timestamp}.jpg`;
        const filepath = path.join(OUTPUT, filename);
        
        const base64 = imgData.split(',')[1];
        fs.writeFileSync(filepath, Buffer.from(base64, 'base64'));
        
        const sizeKB = fs.statSync(filepath).size / 1024;
        console.log(`\n💾 Saved: ${filepath} (${sizeKB.toFixed(0)} KB)`);
        
        console.log('\n🖼 Setting wallpaper...');
        setWallpaper(filepath);
        
    } finally {
        await browser.close();
    }
    
    console.log('\n✅ Done!');
}

main().catch(e => {
    console.error(`\n❌ Error: ${e.message}`);
    process.exit(1);
});
