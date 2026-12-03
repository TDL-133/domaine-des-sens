// Vérif orchestrateur : rafales trackpad réalistes sur /e/ (avec intro)
const {chromium}=require('/Users/lopato/Documents/DAGORSEY/domaine-des-sens/tests/e/node_modules/playwright-core');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
await p.goto('http://127.0.0.1:4173/e/',{waitUntil:'networkidle'});
await wait(4500); // laisser l'intro finir
const cur=async()=>{try{return await p.locator('.scene.cur').first().getAttribute('aria-label')}catch{return '?'}};
console.log('départ:',await cur());
async function burst(deltas,gap=10){for(const d of deltas){await p.mouse.wheel(0,d);await wait(gap)}}
await p.mouse.move(720,450);
// rafale 1 : petits deltas + traîne inertielle
await burst([8,12,20,30,40,35,25,15,8,5,3,2,1,1]);
await wait(2500);
console.log('après rafale 1:',await cur());
// rafale 2 immédiate (inertie résiduelle éventuelle)
await burst([10,15,25,40,30,20,10,5,2,1]);
await wait(2500);
console.log('après rafale 2:',await cur());
// geste lent : petits deltas cumulés
await burst([4,4,4,4,4,4,4,4,4,4,4,4],40);
await wait(2500);
console.log('après geste lent:',await cur());
await b.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
