// Use PLAYWRIGHT_MODULE to point at an existing Playwright installation.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pages = ['index','about','robot','outreach','competitions','resources','opensourcing','botfolio','gallery','sponsors','contact'];
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.BROWSER_PATH ? {executablePath:process.env.BROWSER_PATH} : {})});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await fs.mkdir(path.join(root,'output/site-review'),{recursive:true});
  const results=[];
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:1000});
    for (const name of pages) {
      await page.goto(pathToFileURL(path.join(root,name+'.html')).href, {waitUntil:'load'});
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('img[src]').evaluateAll(imgs => Promise.all(imgs.map(img => {
        img.loading = 'eager';
        return img.complete ? Promise.resolve() : new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
      })));
      assert.equal(await page.locator('h1').count(),1,`${name}: one main heading`);
      const overflow = await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      if(overflow.scroll>overflow.width+1) console.log(await page.locator('body *').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,65)}))));
      assert(overflow.scroll<=overflow.width+1, `${name} ${width}: overflow ${JSON.stringify(overflow)}`);
      const missingImages = await page.locator('img[src]').evaluateAll(imgs=>imgs.filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src));
      assert.deepEqual(missingImages,[], `${name}: image loading`);
      if (width===1440) {
        const links = await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
        for (const href of links.filter(h=>!/^https?:|^mailto:/.test(h))) {
          const [filename, fragment] = href.split('#');
          const file = path.join(root,filename||name+'.html');
          const content = await fs.readFile(file,'utf8');
          if (fragment) assert(content.includes(`id="${fragment}"`),`${name}: missing anchor ${href}`);
        }
        await page.locator('.nav-group summary').click();
        assert(await page.locator('.nav-dropdown').isVisible());
        await page.keyboard.press('Escape');
        assert(!(await page.locator('.nav-dropdown').isVisible()));
      } else {
        await page.locator('.menu-button').click();
        assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'),'true');
        assert(await page.locator('#main-nav').isVisible());
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.menu-button').getAttribute('aria-expanded'),'false');
      }
      await page.evaluate(()=>document.activeElement?.blur());
      if ([1440,390].includes(width)) await page.screenshot({path:path.join(root,`output/site-review/${name}-${width}.png`),fullPage:true});
      results.push(`${name} @ ${width}: OK`);
    }
  }
  await page.goto(pathToFileURL(path.join(root,'gallery.html')).href);
  await page.getByRole('button',{name:'Workshop',exact:true}).click();
  assert.equal(await page.locator('.gallery-card:visible').count(),1);
  await page.locator('.gallery-card:visible button').click();
  assert(await page.locator('#lightbox').isVisible());
  await page.keyboard.press('Escape');
  assert(!(await page.locator('#lightbox').isVisible()));
  await page.getByRole('button',{name:'All photos',exact:true}).click();
  assert.equal(await page.locator('.gallery-card:visible').count(),5);
  await page.goto(pathToFileURL(path.join(root,'sponsors.html')).href);
  await page.locator('.details-list summary').first().click();
  assert.equal(await page.locator('.details-list details').first().getAttribute('open'),'');
  assert.deepEqual(errors,[], 'No JavaScript runtime errors');
  await fs.writeFile(path.join(root,'output/site-review/check-results.txt'),results.join('\n')+'\nGallery filtering, lightbox, FAQ, navigation, links, assets: OK\n');
  console.log(`${results.length} responsive page checks passed; links, assets, navigation, gallery, and FAQ passed.`);
  await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
