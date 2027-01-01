'use strict';
// Bounded native layout regression. Inputs are synthetic, with no personal data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { slug, version, name } = require('../app.config.json');
const license = fs.readFileSync('LICENSE', 'utf8').replace(/\r\n/g, '\n').trim();
const cfg = { slug, bp: 640, nav: '.mobile-workspace-tabs', header: '#helpDialog .dialog-head',
  body: '#helpDialog .dialog-body', details: '#helpDialog details.help-build' };
const evidence = path.resolve('test-results/mobile-layout');
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function bounds(locator, width, height, label, vertical = true) {
  const r = await locator.boundingBox();
  assert.ok(r && r.x >= -1 && r.x + r.width <= width + 1 && (!vertical || (r.y >= -1 && r.y + r.height <= height + 1)), label + ': bounds ' + JSON.stringify(r));
}
async function metadata(page, language) {
  for (const id of ['buildVersion', 'builtAt', 'appLicenseText']) {
    assert.equal(await page.locator('#' + id).count(), 1, id + ' unique');
    assert.equal(await page.locator(cfg.details + ' #' + id).count(), 1, id + ' inside About');
  }
  assert.equal(await page.locator('header #versionBadge, #dependencyCount').count(), 0);
  assert.equal(await page.locator('footer #footerVersion').textContent(), 'v' + version);
  assert.equal(await page.locator('#buildVersion').textContent(), version);
  assert.match(await page.locator('#builtAt').textContent(), /^\d{4}-\d\d-\d\d \d\d:\d\d UTC$/);
  assert.equal((await page.locator('#appLicenseText').textContent()).trim(), license);
  assert.equal((await page.locator(cfg.details + ' > summary').textContent()).trim(),
    language === 'ja' ? 'アプリ情報' : 'About this app');
  assert.equal((await page.locator(cfg.details + ' .license-details > summary').textContent()).trim(),
    language === 'ja' ? 'ライセンス全文' : 'Full license text');
}
async function checkHeader(page, label) {
  const header = await page.evaluate(() => {
    const title = document.querySelector('#brandName');
    const text = document.createRange();
    text.selectNodeContents(title);
    const outer = document.querySelector('.app-header').getBoundingClientRect();
    const actions = document.querySelector('.header-actions').getBoundingClientRect();
    const clip = title.closest('.brand').getBoundingClientRect();
    const lines = [...text.getClientRects()];
    return { title: title.textContent, fits: lines.length > 0 && lines.every(r =>
      r.left >= clip.left-1 && r.right <= Math.min(actions.left,clip.right)+1 &&
      r.top >= outer.top-1 && r.bottom <= outer.bottom+1) };
  });
  assert.equal(header.title, name, label + ': title');
  assert.ok(header.fits, label + ': title fits beside language and Help controls');
}
// Run after the two-frame preview checks, using real IndexedDB in an isolated browser context.
async function checkRecovery(page, phone, label) {
  const canvas = page.locator('#pixelCanvas');
  const snapshot = () => canvas.evaluate(el => {
    const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
    return Array.from(data);
  });
  const waitForSave = () => page.waitForFunction(() =>
    document.querySelector('#projectStatus').dataset.state === 'saved');
  await canvas.click();
  const drawn = await snapshot();
  assert.ok(drawn.some(Boolean), label + ': nonempty recovery fixture');
  await waitForSave();
  if (!phone) {
    // No further pixel or filename change should be needed to persist preferences.
    await page.locator('#eraserButton').click();
    await page.locator('[data-brush="4"]').click();
    await page.locator('#loopPreviewButton').click();
    await page.locator('[data-png-scale="8"]').click();
    await page.locator('[data-sprite-layout="grid"]').click();
    await page.locator('#spriteColumns').fill('2');
    await page.locator('#spriteColumns').press('Tab');
    await waitForSave();
  }
  const dialog = page.locator('#appConfirmDialog[open]');
  for (const dismissal of ['Escape', 'close', 'backdrop', 'Enter']) {
    await page.reload();
    await dialog.waitFor();
    await settle(page); // allow initial focus to settle before pressing Enter
    if (dismissal === 'close') await page.locator('#appConfirmClose').click();
    else if (dismissal === 'backdrop') await page.mouse.click(1, 1);
    else await page.keyboard.press(dismissal);
    await dialog.waitFor({ state: 'hidden' });
    assert.ok(await canvas.isVisible(), label + ': ' + dismissal + ' resumes the existing project');
    assert.deepEqual(await snapshot(), drawn, label + ': recovery preserves edited pixels');
    assert.equal(await page.locator('#frameStrip .frame-card').count(), 2);
  }
  if (!phone) {
    for (const selector of ['#eraserButton', '[data-brush="4"]', '[data-png-scale="8"]', '[data-sprite-layout="grid"]'])
      assert.equal(await page.locator(selector).getAttribute('aria-pressed'), 'true', label + ': restores ' + selector);
    assert.equal(await page.locator('#loopPreviewButton').getAttribute('aria-pressed'), 'false');
    assert.equal(await page.locator('#spriteColumns').inputValue(), '2');
  }
  await page.reload();
  await dialog.waitFor();
  await page.locator('#appConfirmOk').click();
  await dialog.waitFor({ state: 'hidden' });
  await page.locator('#setupView').waitFor();
  assert.equal(await canvas.isVisible(), false, label + ': only explicit Start new returns to setup');
}
async function checkPngFeedback(page, label) {
  const input = page.locator('#pngFileInput'), report = page.locator('#setupImportResult');
  const png = async (width, height, name) => {
    const data = await page.evaluate(([w,h]) => {
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      return canvas.toDataURL().split(',')[1];
    }, [width,height]);
    return {name, mimeType:'image/png', buffer:Buffer.from(data,'base64')};
  };
  const large = await Promise.all([129,256,512].map(w=>png(w,8,'frame-'+w+'.png')));
  await input.setInputFiles(large);
  await report.waitFor();
  const message = await report.innerText();
  assert.equal((message.match(/128\s*×\s*128/g)||[]).length,1,label+': one size limit, not one per failed file');
  assert.ok(message.includes('3'),label+': count of rejected PNGs');
  assert.ok(!message.includes('frame-'),label+': names initially folded');
  const details = report.locator('summary');
  assert.equal(await details.count(),1);
  await details.press('Enter');
  for (const file of large) {
    const row = report.locator('li').filter({hasText:file.name});
    assert.ok(await row.isVisible(),label+': affected file '+file.name);
    assert.ok((await row.innerText()).includes(file.buffer.readUInt32BE(16)+' × 8'),label+': measured dimensions');
  }
  await details.press('Space');
  assert.equal(await report.locator('details[open]').count(),0);
  assert.equal(await input.evaluate(el=>el.value),'',label+': PNG selection can be retried');
  assert.ok(await page.locator('#setupImportButton').isEnabled());
  return [await png(16,16,'ok.png'),...large,await png(8,8,'small.png')];
}
async function checkExportRoundTrips(page) {
  const download = async (button, displayed, expected) => {
    assert.equal(await page.locator(displayed).textContent(), expected);
    const [item] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()]);
    assert.equal(item.suggestedFilename(), expected);
    return fs.readFileSync(await item.path());
  };
  await page.locator('[data-preset="32"]').click();
  await page.locator('#fillButton').click();
  await page.locator('#pixelCanvas').click();
  const filename = page.locator('#outputFilename'), columns = page.locator('#spriteColumns');
  await filename.fill('cat.pixel-project.json');
  await filename.blur();
  const backup = await download('#saveProjectButton','#projectOutputName','cat.pixel-project.json');
  assert.equal(JSON.parse(backup).settings.spriteColumns,4,'one-frame file remembers the preference');
  await page.waitForFunction(()=>document.querySelector('#projectStatus').dataset.state==='saved');
  await page.reload();
  await page.locator('#appConfirmDialog[open]').waitFor();
  assert.equal(await page.locator('#setupTitle').textContent(),'新しいキャンバス');
  assert.equal(await page.locator('#setupView').getAttribute('aria-busy'),null);
  assert.ok(await page.locator('[data-preset="32"]').isDisabled());
  await page.keyboard.press('Escape');
  const grid = page.locator('[data-sprite-layout="grid"]');
  for (const fromFile of [false,true]) {
    if (fromFile) {
      await page.locator('#projectFileInput').setInputFiles({name:'cat.pixel-project.json',mimeType:'application/json',buffer:backup});
      await page.locator('#appConfirmOk').click();
      await page.waitForFunction(()=>document.querySelectorAll('.frame-card').length===1);
    }
    for (let i=1;i<4;i++) await page.locator('#duplicateFrameButton').click();
    await grid.click();
    assert.equal(await columns.inputValue(),'4',fromFile?'project file':'autosave');
    assert.equal(await page.locator('#spriteOutputSize').textContent(),'128 × 32 px');
    await columns.fill('2');
    await columns.blur();
    const png=await download('#saveSpriteSheetButton','#spriteOutputName','cat-spritesheet.png');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[64,64]);
    await page.locator('#deleteFrameButton').click();
    assert.equal(await columns.inputValue(),'2');
  }
  await page.locator('#duplicateFrameButton').click();
  await page.locator('#hexColor').fill('#FF0000');
  await page.locator('#hexColor').blur();
  await page.locator('#pixelCanvas').click();
  await page.locator('#frameDurationInput').fill('230');
  await page.locator('#frameDurationInput').blur();
  await filename.fill('cat-frame-01.png');
  await filename.blur();
  await download('#savePngButton','#pngOutputName','cat-frame-04.png');
  await filename.fill('my cool/anim:v2?');
  await filename.blur();
  const gif=await download('#saveGifButton','#gifOutputName','my cool-anim-v2.gif');
  // Check the actual downloaded bytes with Chromium's native animated GIF decoder.
  const decoded=await page.evaluate(async bytes=>{
    const decoder=new ImageDecoder({type:'image/gif',data:new Uint8Array(bytes)});
    await decoder.tracks.ready;
    const {frameCount,repetitionCount}=decoder.tracks.selectedTrack;
    const ctx=document.createElement('canvas').getContext('2d'),frames=[];
    for(let i=0;i<frameCount;i++){
      const {image}=await decoder.decode({frameIndex:i});
      ctx.drawImage(image,0,0);
      frames.push([image.displayWidth,image.displayHeight,image.duration,...ctx.getImageData(0,0,1,1).data]);
      image.close();
    }
    decoder.close();
    return {frames,repetitionCount};
  },Array.from(gif));
  const green=[32,32,100000,22,98,79,255];
  assert.deepEqual(decoded,{frames:[green,green,green,[32,32,230000,255,0,0,255]],repetitionCount:Infinity});
}
// Start from the empty setup screen returned by checkRecovery.
async function checkExportAndFrames(page) {
  const resize = async width => { await page.setViewportSize({width,height:844}); await settle(page); };
  for (const width of [640,641,820,821]) {
    await resize(width);
    for (const selector of ['.local-badge','[data-bk-footer]'])
      assert.equal(await page.locator(selector).isVisible(),width>820,selector+' at '+width);
    assert.ok(await page.locator(cfg.nav).isHidden());
  }
  await checkExportRoundTrips(page);
  const grid = page.locator('[data-sprite-layout="grid"]');
  const horizontal = page.locator('[data-sprite-layout="horizontal"]');
  for (const ja of [true,false]) {
    await resize(1280);
    if (!ja) await page.locator('#languageButton').click();
    const names = [
      ['.preset-grid','キャンバスサイズのプリセット','Canvas presets'],
      ['#editorView','ドット絵エディター','Pixel editor'],
      ['.canvas-toolbar','キャンバスの表示操作','Canvas view controls'],
      ['.mobile-controls','スマートフォンの描画ツール','Mobile drawing controls'],
      ['#selectionActions','選択範囲の操作','Selection actions'],
      [cfg.nav,'スマートフォンの作業画面','Mobile workspace'],
      ['#hexColor','カラーコード（HEX）','HEX color'],
      ['#mobileHexColor','カラーコード（HEX）','HEX color']
    ];
    for (const [selector,japanese,english] of names)
      assert.equal(await page.locator(selector).getAttribute('aria-label'),ja?japanese:english,selector);
    for (const width of [1280,390]) {
      await resize(width);
      if (width===390) await page.locator('[data-mobile-page-button="edit"]').click();
      const onion=page.getByRole('button',{name:ja?'オニオンスキン':'Onion Skin',exact:true});
      await onion.click();
      assert.equal(await onion.getAttribute('aria-pressed'),String(width===390),'name independent of state');
    }
    await page.locator('[data-mobile-page-button="frames"]').click();
    for (const name of (ja?['前へ移動','後ろへ移動']:['Move earlier','Move later'])) {
      const button=page.getByRole('button',{name,exact:true});
      const rect=await button.boundingBox();
      assert.ok(rect.width>=44 && rect.height>=44 && await button.locator('svg').isVisible(),name);
      await button.click();
    }
    assert.ok(await page.locator('#frameStrip').evaluate(strip=>{
      const bounds=strip.getBoundingClientRect();
      return strip.children.length===4 && [...strip.children].every(card=>{
        const rect=card.getBoundingClientRect();
        return rect.left>=bounds.left-1 && rect.right<=bounds.right+1 &&
          [...card.querySelectorAll('.frame-meta > *')].every(el=>el.scrollWidth<=el.clientWidth+1);
      });
    }),'four complete frame cards at 390px');
    await page.locator('[data-mobile-page-button="export"]').click();
    for (const width of [320,360,375,390,640,641,768,820,821,1280]) {
      await resize(width);
      assert.equal(await page.locator(cfg.nav).isVisible(),width<=640);
      assert.equal(await page.locator('[data-bk-footer]').isVisible(),width>820);
      for (const active of [horizontal,grid]) {
        await active.click();
        assert.equal(await horizontal.getAttribute('aria-pressed'),String(active===horizontal));
        assert.equal(await grid.getAttribute('aria-pressed'),String(active===grid));
        const fits=await page.locator('[data-sprite-layout]').evaluateAll(buttons=>buttons.every(button=>{
          const range=document.createRange();
          range.selectNodeContents(button);
          const label=range.getBoundingClientRect(), rect=button.getBoundingClientRect();
          return label.width>0 && label.left>=rect.left && label.right<=rect.right && rect.right<=innerWidth;
        }));
        assert.ok(fits,(ja?'ja':'en')+' Sprite Sheet labels at '+width);
      }
    }
  }
}
async function main() {
  fs.mkdirSync(evidence, { recursive: true });
  const browser = await chromium.launch();
  try {
    const cases = [];
    for (const language of ['ja', 'en']) for (const [width, height] of [[1360,900], [cfg.bp+1,568], [cfg.bp,568], [320,568], [393,252]]) cases.push({ file:'dist/index.html', language, width, height });
    cases.push({file:'dist/index.self-extract.html',language:'en',width:360,height:640}, {file:cfg.slug+'.html',language:'ja',width:1360,height:900});
    for (const {file, language, width, height} of cases) {
      const context = await browser.newContext({ viewport:{width,height}, locale:language, reducedMotion:'reduce' });
      const page = await context.newPage(), errors = [], requests = [], label = `${file} ${language} ${width}x${height}`;
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
      try {
        await page.goto(pathToFileURL(path.resolve(file)).href);
        await page.locator('#helpButton').waitFor();
        const iconDecoration = await page.locator('#appBrandIcon').evaluate(img=>{
          const css=getComputedStyle(img);
          return {parent:img.parentElement.className,borderRadius:css.borderRadius,shadow:css.boxShadow,imageSrc:img.currentSrc};
        });
        assert.equal(iconDecoration.parent,'brand',label+': canonical SVG is not boxed in an extra wrapper');
        assert.equal(iconDecoration.borderRadius,'0px',label+': no outer icon radius');
        assert.equal(iconDecoration.shadow,'none',label+': no extra icon shadow');
        assert.ok(iconDecoration.imageSrc.startsWith('data:image/svg+xml;base64,'),label+': embedded canonical icon');
        await page.waitForFunction(() => /^\d+\.\d+\.\d+$/.test(document.querySelector('#buildVersion').textContent));
        if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
        assert.equal((await page.locator('[data-i18n="localBadge"]').textContent()).trim(), language === 'ja' ? '完全ローカル処理' : 'Fully local processing');
        await checkHeader(page, label);
        assert.equal(/ドロップ|\bdrop\b/i.test(await page.locator('#setupView').innerText()),
          width > cfg.bp, label + ': drag-and-drop guidance only on desktop');
        const custom = page.locator('#customCanvasDetails');
        assert.equal(await custom.evaluate(el=>el.open),false,label+': Custom starts folded');
        assert.equal(await page.locator('#customWidth').isVisible(),false,label+': Custom inputs are initially hidden');
        assert.equal((await page.locator('[data-i18n="presetLarge"]').textContent()).trim(),language==='ja'?'最大サイズ':'Maximum size',label+': preset note');
        await custom.locator('summary').focus(); await page.keyboard.press('Enter');
        assert.equal(await custom.evaluate(el=>el.open),true,label+': Enter expands Custom');
        assert.equal(await page.locator('#customWidth').isVisible(),true,label+': custom dimensions become visible');
        await page.keyboard.press('Space');
        assert.equal(await custom.evaluate(el=>el.open),false,label+': Space folds Custom');
        if (file==='dist/index.html' && language==='ja' && [320,1360].includes(width)) {
          await page.screenshot({path:path.join(evidence,'ja-'+width+'-setup.png')});
        }
        const setupStyles=await page.evaluate(() => {
          const computed = selector=>getComputedStyle(document.querySelector(selector));
          return {customBorderLeft:computed('.custom-card').borderLeftWidth,
                  customBorderTop:computed('.custom-card').borderTopWidth,
                  importBorderLeft:computed('.setup-import-card').borderLeftWidth,
                  importBorderTop:computed('.setup-import-card').borderTopWidth};
        });
        assert.deepEqual(setupStyles,{customBorderLeft:'0px',customBorderTop:'0px',importBorderLeft:'0px',importBorderTop:'1px'},label+': Custom unboxed; import retains divider');
        assert.equal(await page.locator('.local-badge').isVisible(), page.viewportSize().width > 820 && (width > cfg.bp), label + ': local badge hidden on phones');
        if (await page.locator('.local-badge').isVisible()) await bounds(page.locator('.local-badge'), width, height, label, false);
        assert.equal(await page.locator('body > footer').isVisible(), page.viewportSize().width > 820, label + ': initial footer');
        assert.equal(await page.locator(cfg.nav).isVisible(),false,'no project yet');
        const retryFiles=file==='dist/index.html' && [320,1360].includes(width) ? await checkPngFeedback(page,label) : null;
        await page.locator('[data-preset="16"]').click();
        await page.waitForFunction(()=>document.body.dataset.projectState==='editing');
        assert.equal(await page.locator('#editorView').isVisible(),true);
        if(language==='en') {
          for(const selector of ['#spriteOutputDetails','#gifOutputDetails'])
            assert.doesNotMatch(await page.locator(selector).textContent(),/\b1 (?:frames|columns|rows)\b/,label+': singular frame and grid dimensions');
        }
        assert.equal(await page.locator('#projectOutputName').textContent(),'pixel-animation.pixel-project.json');
        const mobileLayout=width<=cfg.bp;
        assert.equal(await page.locator('.editor-topbar').isVisible(),!mobileLayout,label+': project header only on desktop');
        assert.equal(await page.locator('.canvas-footer .project-info').count(),mobileLayout?1:0,label+': project metadata moved to footer on phones');
        assert.equal(await page.locator('.editor-topbar .project-info').count(),mobileLayout?0:1,label+': one live project status');
        assert.equal(await page.locator('#projectSize').isVisible(),true,label+': canvas dimensions remain visible');
        assert.equal((await page.locator('#projectSize').textContent()).trim(),'16 × 16',label+': same dimensions in moved info');
        assert.equal(await page.locator('.canvas-footer > span:first-child').isVisible(),!mobileLayout,label+': redundant zoom footer hidden on phones');
        assert.equal(await page.locator('#projectStatus').isVisible(),true,label+': autosave status remains visible');
        if (mobileLayout) {
          const picker = page.locator('.mobile-tool-row').getByRole('button', {
            name: language === 'ja' ? 'スポイト' : 'Eyedropper', exact: true
          });
          assert.equal(await picker.count(), 1, label + ': accessible mobile eyedropper');
          assert.ok(await picker.evaluate(button => button.scrollWidth <= button.clientWidth + 1),
            label + ': mobile eyedropper label fits the button');
          const stageHeight=await page.locator('#canvasStage').evaluate(el=>parseFloat(getComputedStyle(el).height));
          assert.ok(stageHeight>=Math.min(height*.46,400)+40,label+': taller phone canvas '+stageHeight);
          assert.ok((await page.locator('.canvas-footer').boundingBox()).height<=48,label+': compact phone metadata footer');
        }
        assert.equal(await page.locator('#fitButton').count(),0,label+': separate Fit button removed');
        const liveZoom=page.locator('#toolbarScaleValue');
        const fittedZoom=(await liveZoom.textContent()).trim();
        assert.match(fittedZoom,/^\d+×$/,label+': live zoom is a button');
        assert.match(await liveZoom.getAttribute('aria-label'),language==='ja'?/全体を表示/:/Fit canvas to view/,label+': accessible fit label');
        await page.locator('#zoomInButton').click();
        assert.notEqual((await liveZoom.textContent()).trim(),fittedZoom,label+': zoom increment');
        await liveZoom.click();
        assert.equal((await liveZoom.textContent()).trim(),fittedZoom,label+': tapping live zoom fits canvas');
        await page.locator('#zoomInButton').click();
        await liveZoom.focus(); await page.keyboard.press('Space');
        assert.equal((await liveZoom.textContent()).trim(),fittedZoom,label+': Space on live zoom fits canvas');
        assert.ok((await liveZoom.getAttribute('aria-label')).startsWith(fittedZoom+' · '),label+': accessible current zoom');
        const active = page.locator('.tool-button[aria-pressed=true]:visible, .mobile-page-button[aria-pressed=true]:visible');
        assert.equal(await active.count(),mobileLayout?2:1,label+': active tool and mobile page');
        for (const button of await active.all()) {
          const rect=await button.boundingBox();
          assert.ok(rect.width>=44 && rect.height>=44,label+': active touch target');
          assert.equal(await button.evaluate(el=>getComputedStyle(el).boxShadow),'none',label+': no raised selection');
        }
        const editorStyles=await page.evaluate(() => {
          const computed = selector=>getComputedStyle(document.querySelector(selector));
          return {
            exportCardBorderLeft:computed('.export-card:nth-child(2)').borderLeftWidth,
            projectFileBorderLeft:computed('.project-file-card').borderLeftWidth,
            projectFileBorderBottom:computed('.project-file-card').borderBottomWidth,
            exportInfoBackground:computed('.export-info').backgroundColor,
            exportButtonBackground:computed('#savePngButton').backgroundColor
          };
        });
        assert.equal(editorStyles.projectFileBorderLeft,'0px',label+': no project-card box');
        assert.equal(editorStyles.projectFileBorderBottom,'1px',label+': project separation');
        assert.equal(editorStyles.exportCardBorderLeft,width<=cfg.bp?'0px':'1px',label+': export rows or columns');
        assert.equal(editorStyles.exportInfoBackground,'rgba(0, 0, 0, 0)',label+': export metadata unboxed');
        if(file==='dist/index.html' && language==='ja' && [320,1360].includes(width))
          await page.screenshot({path:path.join(evidence,'ja-'+width+'-editor.png')});
        assert.equal(await page.locator('.page-intro').isVisible(),false,label + ': intro hidden in editor');
        assert.equal(await page.locator('#fileFallbackButton').count(),0,label + ': extra picker removed');
        for (const w of [cfg.bp+1, cfg.bp, width]) {
          await page.setViewportSize({width:w,height}); await settle(page);
          assert.equal(await page.locator('body > footer').isVisible(), page.viewportSize().width > 820, label + ': footer resize');
          assert.equal(await page.locator(cfg.nav).isVisible(), w <= cfg.bp, label + ': functional bar');
          assert.equal(await page.locator('.editor-topbar').isVisible(),w>cfg.bp,label+': topbar breakpoint');
          assert.equal(await page.locator('.canvas-footer .project-info').count(),w<=cfg.bp?1:0,label+': status follows breakpoint');
          assert.equal(await page.locator('.editor-topbar .project-info').count(),w>cfg.bp?1:0,label+': desktop status restored');
          assert.equal(await page.locator('#projectStatus').count(),1,label+': one status element after resize');
          assert.equal(await page.locator('#projectStatus').isVisible(),true,label+': status visible after resize');
           assert.equal(await page.locator('.editor-top-actions').isVisible(), w > cfg.bp, label + ': top actions only on desktop');
          if (w <= cfg.bp) await bounds(page.locator(cfg.nav), w, height, label);
        }
        if (width <= cfg.bp) {
          await page.locator('[data-mobile-page-button="frames"]').click();
          assert.equal(await page.locator('#mobileImportButton').isVisible(),true,label + ': PNG import available under Frames');
          assert.equal(await page.locator('#editorImportButton').isVisible(),false,label + ': top import hidden');
          await bounds(page.locator('#mobileImportButton'),width,height,label,false);
          await page.locator('[data-mobile-page-button="export"]').click();
          assert.equal(await page.locator('#mobileNewCanvasButton').isVisible(),true,label + ': new canvas available under Export');
          const mobileStyles=await page.evaluate(()=>{
            const computed=selector=>getComputedStyle(document.querySelector(selector));
            return {settingsBorder:computed('.mobile-setting-card').borderLeftWidth,
                    exportBorderLeft:computed('.export-card:nth-child(2)').borderLeftWidth,
                    exportBorderTop:computed('.export-card:nth-child(2)').borderTopWidth};
          });
          assert.deepEqual(mobileStyles,{settingsBorder:'0px',exportBorderLeft:'0px',exportBorderTop:'1px'},label+': phone settings and exports are flat sections');
          if(file==='dist/index.html' && language==='ja' && width===320)
            await page.screenshot({path:path.join(evidence,'ja-320-export.png')});
          assert.equal(await page.locator('#newCanvasButton').isVisible(),false,label + ': top new canvas hidden');
          await bounds(page.locator('#mobileNewCanvasButton'),width,height,label,false);
          const workspace=page.locator('main');
          await workspace.evaluate(el=>{el.scrollTop=el.scrollHeight;});
          await page.locator('[data-mobile-page-button="edit"]').click();
          await settle(page);
          assert.equal(await workspace.evaluate(el=>el.scrollTop),0,label+': leaving a scrolled Export returns to the editor toolbar');
          if (width===320) {
            // A keyboard or address bar can resize the viewport while the stage is hidden.
            const resizeOffscreen=async h=>{
              await page.locator('[data-mobile-page-button="export"]').click();
              await page.setViewportSize({width,height:h}); await settle(page);
              await page.locator('[data-mobile-page-button="edit"]').click(); await settle(page);
            };
            await resizeOffscreen(height-16);
            const auto=await liveZoom.textContent();
            await liveZoom.click();
            assert.equal(await liveZoom.textContent(),auto,label+': automatic zoom still fits after a hidden resize');
            await page.locator('#zoomInButton').click();
            const manual=await liveZoom.textContent();
            await resizeOffscreen(height);
            assert.equal(await liveZoom.textContent(),manual,label+': manual zoom is preserved across page changes');
            await liveZoom.click();
          }
        }
        // Real playback, one-button pause, clear loop state, and keyboard scrubbing.
        if(width<=cfg.bp) await page.locator('[data-mobile-page-button="preview"]').click();
        const previewStage=page.locator('#previewStage'), toggle=page.locator('#playPreviewButton');
        assert.equal(await previewStage.isVisible(),true,label+': preview stage available');
        const previewLayoutBounds=await page.locator('.preview-layout').evaluate(el=>{
          const rect=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect();
          return {width:rect.width,leftInset:rect.left-parent.left,rightInset:parent.right-rect.right};
        });
        if(width>cfg.bp){
          assert.ok(previewLayoutBounds.width<=705,label+': bounded desktop player '+JSON.stringify(previewLayoutBounds));
          assert.ok(previewLayoutBounds.width>400,label+': stage occupies useful desktop width '+JSON.stringify(previewLayoutBounds));
          assert.ok(Math.abs(previewLayoutBounds.leftInset-previewLayoutBounds.rightInset)<2,label+': centered desktop player '+JSON.stringify(previewLayoutBounds));
        } else assert.ok(previewLayoutBounds.width>0,label+': mobile preview remains full width');
        const previewComposition=await page.evaluate(()=>{
          const rect=selector=>document.querySelector(selector).getBoundingClientRect();
          const header=rect('.preview-heading'),stage=rect('#previewStage'),buttons=rect('.preview-actions'),frame=rect('#previewCanvas');
          return {headerY:header.top,headerBottom:header.bottom,stageY:stage.top,stageBottom:stage.bottom,buttonsY:buttons.top,
            stageW:stage.width,stageH:stage.height,frameW:frame.width,frameH:frame.height,
            stageBackground:getComputedStyle(document.querySelector('#previewStage')).backgroundColor,
            canvasBackground:getComputedStyle(document.querySelector('#previewCanvas')).backgroundImage};
        });
        if(width>cfg.bp){
          assert.ok(previewComposition.headerBottom<previewComposition.stageY,label+': title above viewport');
          assert.ok(previewComposition.buttonsY>previewComposition.stageBottom,label+': playback controls below viewport');
          assert.equal(previewComposition.stageH,288,label+': desktop viewing area is large but bounded');
          assert.ok(previewComposition.frameW>=224,label+': pixels displayed larger on desktop');
        } else {
          assert.ok(previewComposition.headerY>previewComposition.stageBottom,label+': phone keeps viewport above metadata');
        }
        assert.ok(previewComposition.canvasBackground.includes('linear-gradient'),label+': checkerboard belongs to pixels');
        assert.equal(previewComposition.stageBackground,'rgb(240, 240, 237)',label+': neutral viewer surround');
        assert.equal(await page.locator('#pausePreviewButton').count(),0,label+': no redundant Pause button');
        assert.equal(await toggle.getAttribute('aria-pressed'),'false',label+': initially stopped');
        assert.equal((await page.locator('#previewPlayLabel').textContent()).trim(),language==='ja'?'再生':'Play',label+': play text');
        assert.equal(await page.locator('#previewScrubber').isVisible(),false,label+': no scrubber for one frame');
        const previewBounds=await page.evaluate(()=>{
          const stage=document.querySelector('#previewStage').getBoundingClientRect(),canvas=document.querySelector('#previewCanvas').getBoundingClientRect();
          return {stageW:stage.width,stageH:stage.height,canvasW:canvas.width,canvasH:canvas.height};
        });
        assert.ok(previewBounds.canvasW<=previewBounds.stageW-8&&previewBounds.canvasH<=previewBounds.stageH-8,label+': artwork fits preview '+JSON.stringify(previewBounds));
        await page.locator('#loopPreviewButton').click();
        assert.equal(await page.locator('#loopPreviewButton').getAttribute('aria-pressed'),'false',label+': loop off');
        await page.locator('#loopPreviewButton').click();
        assert.equal(await page.locator('#loopPreviewButton').getAttribute('aria-pressed'),'true',label+': loop on');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-pressed'),'true',label+': playing');
        assert.equal((await page.locator('#previewPlayLabel').textContent()).trim(),language==='ja'?'一時停止':'Pause',label+': pause text');
        assert.equal(await page.locator('#previewPauseIcon').isVisible(),true,label+': pause icon');
        await toggle.focus(); await page.keyboard.press('Space');
        assert.equal(await toggle.getAttribute('aria-pressed'),'false',label+': Space pauses');
        assert.equal(await page.locator('#previewPlayIcon').isVisible(),true,label+': play icon');
        await page.locator('#restartPreviewButton').click();
        assert.ok((await page.locator('#previewStatus').textContent()).startsWith('1 / 1'),label+': restart');
        if(width<=cfg.bp) await page.locator('[data-mobile-page-button="frames"]').click();
        await page.locator('#addFrameButton').click();
        if(width<=cfg.bp) await page.locator('[data-mobile-page-button="preview"]').click();
        const slider=page.locator('#previewFrameSlider');
        assert.equal(await page.locator('#previewScrubber').isVisible(),true,label+': multi-frame scrubber');
        assert.equal(await slider.getAttribute('max'),'2',label+': scrubber frame count');
        await slider.focus(); await page.keyboard.press('Home');
        assert.equal(await slider.inputValue(),'1',label+': scrub to start');
        await page.keyboard.press('ArrowRight');
        assert.equal(await slider.inputValue(),'2',label+': arrow steps between frames');
        assert.ok((await page.locator('#previewStatus').textContent()).startsWith('2 / 2'),label+': scrub updates preview');
        if(file==='dist/index.html'&&language==='ja'&&[320,1360].includes(width))
          await page.locator('#previewPanel').screenshot({path:path.join(evidence,'ja-'+width+'-preview.png')});
        if(width<=cfg.bp) await page.locator('[data-mobile-page-button="edit"]').click();
        await page.evaluate(() => scrollTo({left:0,top:0,behavior:'instant'})); await settle(page);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': page width');
        await page.locator('#helpButton').click();
        const body = page.locator(cfg.body), details = page.locator(cfg.details);
        await metadata(page, language);
        assert.ok(await body.evaluate(e => e.lastElementChild.classList.contains('help-build')), label + ': final Help child');
        assert.equal(await details.isVisible(), true, label + ': About available on phones too');
        for (const [section, key] of [[details, 'Enter'], [details.locator('.license-details'), 'Space']]) {
          assert.equal(await section.evaluate(e => e.open), false);
          const summary = section.locator(':scope > summary');
          await summary.scrollIntoViewIfNeeded(); await summary.focus(); await page.keyboard.press(key);
          assert.equal(await section.evaluate(e => e.open), true, label + ': nested disclosure opens');
          assert.equal(await page.locator('#helpDialog').isVisible(), true, label + ': keyboard activation keeps Help open');
        }
        await body.evaluate(e => { e.scrollTop = e.scrollHeight; }); await settle(page);
        const end = page.locator('#appLicenseText');
        const last = await end.evaluate(el => {el.scrollIntoView({block:'end'});
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let node, last;
          while (node = walker.nextNode()) if (node.textContent.trim()) last = node;
          if (!last) throw Error('No final Help text');
          const range = document.createRange(); range.setStart(last,last.textContent.trimEnd().length-1); range.setEnd(last,last.textContent.trimEnd().length);
          const r = range.getBoundingClientRect(); let top = 0, bottom = innerHeight;
          for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)) {
            const b = p.getBoundingClientRect(); top = Math.max(top,b.top); bottom = Math.min(bottom,b.bottom);
          }
          return {top:r.top,bottom:r.bottom,clipTop:top,clipBottom:bottom};
        });
        assert.ok(last.top >= last.clipTop-1 && last.bottom <= last.clipBottom+1, label + ': Help end ' + JSON.stringify(last));
        assert.ok(await body.evaluate(e => e.scrollWidth <= e.clientWidth+1), label + ': Help width');
        await bounds(page.locator(cfg.header), width, height, label);
        const chrome = await page.locator(cfg.header).evaluate(header => {
          const rect = e => { const r=e.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
          return {header:rect(header),dialog:rect(header.closest('dialog')),title:rect(header.querySelector('h2')),close:rect(header.querySelector('button'))};
        });
        for (const key of ['title','close']) {
          const r=chrome[key], h=chrome.header, d=chrome.dialog;
          assert.ok(r.x>=Math.max(h.x,d.x)-1 && r.x+r.width<=Math.min(h.x+h.width,d.x+d.width)+1 && r.y>=Math.max(h.y,d.y)-1 && r.y+r.height<=Math.min(h.y+h.height,d.y+d.height)+1, label+': Help '+key+' containment '+JSON.stringify(chrome));
        }
        if (file==='dist/index.html' && [1360,320].includes(width)) { await settle(page); await page.screenshot({path:path.join(evidence,`${language}-${width}.png`)}); }
        const box=await page.locator('#helpDialog').boundingBox();
        const point=[[1,1],[width-1,1],[1,height-1],[width-1,height-1]].find(([x,y])=>x<box.x||x>box.x+box.width||y<box.y||y>box.y+box.height);
        assert.ok(point,label+': genuine backdrop');
        const before=await page.evaluate(()=>({root:scrollY,main:document.querySelector('main').scrollTop}));
        await page.mouse.move(...point); await page.mouse.wheel(0,400); await page.waitForTimeout(100);
        assert.deepEqual(await page.evaluate(()=>({root:scrollY,main:document.querySelector('main').scrollTop})),before,label+': background locked');
        await page.keyboard.press('Escape'); assert.equal(await page.locator('#helpDialog').isVisible(),false);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'helpButton', label + ': Escape restores focus');
        await page.locator('#languageButton').click();
        await metadata(page, language === 'ja' ? 'en' : 'ja');
        await page.locator('#languageButton').click(); await metadata(page, language);
        await page.locator('#helpButton').click(); await page.locator('#closeHelpButton').click();
        assert.equal(await page.locator('#helpDialog').isVisible(), false);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'helpButton', label + ': close restores focus');
        await page.locator('#helpButton').click(); await page.mouse.click(...point);
        assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': genuine backdrop dismisses');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'helpButton', label + ': backdrop restores focus');
        if (retryFiles && width===320) {
          await page.locator('#pngFileInput').setInputFiles(retryFiles);
          const action=page.locator('#appToastAction');
          await action.waitFor();
          await action.press('Enter');
          assert.ok(await action.isHidden(),label+': dismissed details action leaves the tab order');
          const report=page.locator('#editorImportResult');
          assert.equal(await report.locator('summary').count(),2,label+': mixed failures grouped separately');
          assert.ok(await report.locator('summary').first().evaluate(el=>el===document.activeElement),label+': Details focuses the first failure group');
          assert.equal(await report.locator('li').count(),4,label+': all failures retained');
        }
        if ((file === 'dist/index.html' && language === 'ja' && width === 1360) || file === 'dist/index.self-extract.html')
          await checkRecovery(page, mobileLayout, label);
        if (file==='dist/index.html' && language==='ja' && width===1360) await checkExportAndFrames(page);
        assert.deepEqual(errors,[],label+': console errors'); assert.deepEqual(requests,[],label+': runtime requests');
        console.log('PASS '+label);
      } catch (e) { await page.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{}); throw new Error(label+': '+e.message,{cause:e}); }
      finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
