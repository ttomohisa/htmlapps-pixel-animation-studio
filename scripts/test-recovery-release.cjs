'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {test}=require('node:test');
const {gunzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const variants=[['source',fs.readFileSync(path.join(root,'src/index.template.html'),'utf8')]];
if(!process.env.PIXEL_SOURCE_ONLY){
  const dist=path.resolve(process.env.PIXEL_BUILD_DIR||path.join(root,'dist'));
  variants.push(['readable',fs.readFileSync(path.join(dist,'index.html'),'utf8')]);
  variants.push(['root',fs.readFileSync(path.join(root,'pixel-animation-studio.html'),'utf8')]);
  const packed=fs.readFileSync(path.join(dist,'index.self-extract.html'),'utf8');
  const payload=packed.match(/<script id="self-extract-payload"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(payload,'self-extract payload');
  variants.push(['self-extract',gunzipSync(Buffer.from(payload[1],'base64')).toString('utf8')]);
}
function getFunction(html,name){
  const m=new RegExp('^      (?:async )?function '+name+'\\(','m').exec(html);
  assert.ok(m, 'expected function '+name);
  if(name==='initializePersistence'){
    const boundary=html.indexOf('\n      const AppToast =',m.index);
    assert.ok(boundary>m.index,'recovery function boundary');
    return html.slice(m.index,boundary);
  }
  const rest=html.slice(m.index+m[0].length);
  const next=/\n      (?:async )?function [A-Za-z_$][\w$]*\(/.exec(rest);
  assert.ok(next, 'function boundary '+name);
  return html.slice(m.index,m.index+m[0].length+next.index);
}
for(const [label,html] of variants){
  test(label+': invalid IndexedDB frame never mutates the active project',()=>{
    const current=[{marker:'existing work'}],state={projectGeneration:5,width:16,height:16,frames:current};
    const context={state,Uint8ClampedArray,makeFrame(){throw new Error('unexpected valid frame');}};
    vm.createContext(context);
    vm.runInContext(getFunction(html,'restoreProject'),context);
    assert.throws(()=>context.restoreProject({
      width:2,height:2,frames:[{data:Uint8ClampedArray.from([1,2,3])}]
    }),/Invalid saved frame/);
    assert.equal(state.width,16);
    assert.equal(state.height,16);
    assert.equal(state.frames,current);
    assert.equal(state.projectGeneration,5);
  });
  for(const slow of [false,true]) test(label+': '+(slow?'slow':'fast')+' startup clears busy UI before recovery but keeps creation and imports locked',async()=>{
    const state={checkingAutosave:false,persistenceReady:false,persistenceAvailable:true,projectGeneration:0};
    const buttons=[{disabled:false},{disabled:false}],attrs={},title={dataset:{i18n:'setupTitle'},textContent:'setupTitle'};
    const view={querySelectorAll:()=>buttons,setAttribute:(k,v)=>{attrs[k]=v;},removeAttribute:k=>delete attrs[k]};
    const input={value:'new.png'},timers=new Map(),calls=[];
    let finishRead,decide;
    const context={state,$:id=>id==='#setupView'?view:id==='#setupTitle'?title:input,t:x=>x,
      setTimeout(fn,ms){timers.set(ms,fn);return ms;},clearTimeout:id=>timers.delete(id),
      idbGetProject:()=>new Promise(resolve=>{finishRead=resolve;}),
      validateSavedProject:()=>true,formatText:x=>x,
      AppConfirm:{ask:()=>{
        calls.push([title.textContent,title.dataset.i18n,attrs['aria-busy'],timers.size]);
        return new Promise(resolve=>{decide=resolve;});
      }},
      restoreProject:()=>calls.push('restore'),clearAutosave:async()=>calls.push('discard'),
      disablePersistence:()=>{state.persistenceAvailable=false;}};
    vm.createContext(context);
    const names=['createProject','importPngFiles','loadProjectFile','checkStartupDraft','initializePersistence'];
    vm.runInContext(names.map(name=>getFunction(html,name)).join('\n'),context);
    const checking=context.checkStartupDraft();
    assert.equal(attrs['aria-busy'],'true');
    if(slow) timers.get(200)();
    assert.equal(title.textContent,slow?'checkingAutosave':'setupTitle');
    async function assertLocked(){
      assert.ok(buttons.every(button=>button.disabled));
      assert.ok(state.checkingAutosave);
      context.createProject(32,32);
      const file={name:'new.png',size:100};
      await context.importPngFiles([file]);
      await context.loadProjectFile(file);
      assert.equal(state.projectGeneration,0);
      assert.ok(!state.importBusy && !state.projectFileBusy);
    }
    await assertLocked();
    finishRead({width:16,height:16,frames:[{}]});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(calls,[['setupTitle','setupTitle',undefined,0]]);
    await assertLocked();
    decide(slow);
    await checking;
    assert.equal(calls.at(-1),slow?'discard':'restore');
    assert.ok(!state.checkingAutosave);
    assert.ok(buttons.every(button=>!button.disabled));
    assert.equal(title.textContent,'setupTitle');
    assert.ok(attrs['aria-busy']!=='true');
    input.hidden=true;
    context.idbGetProject=async()=>{throw Error('unavailable');};
    await context.checkStartupDraft();
    assert.equal(input.hidden,false,'storage warning is already visible on the setup screen');
    assert.equal(timers.size,0);
    assert.equal(attrs['aria-busy'],undefined);
    assert.ok(buttons.every(button=>!button.disabled));
  });
  test(label+': a blocked startup read times out without a later restore or delete',async()=>{
    let timeout,complete;const calls=[];
    const state={width:0,projectGeneration:0,persistenceReady:false};
    const context={state,idbGetProject:()=>new Promise(resolve=>{complete=resolve;}),
      setTimeout(fn,ms){assert.ok(ms>0 && ms<=10000);timeout=fn;return 1;},clearTimeout(){},
      validateSavedProject:()=>true,AppConfirm:{ask:async()=>calls.push('prompt')},
      restoreProject:()=>calls.push('restore'),clearAutosave:async()=>calls.push('delete'),
      scheduleAutosave:()=>calls.push('save'),disablePersistence(){calls.push('disabled');}};
    vm.runInNewContext(getFunction(html,'initializePersistence'),context);
    const check=context.initializePersistence();
    assert.equal(typeof timeout,'function');
    timeout();await check;
    state.width=32;state.projectGeneration++;
    complete({width:16,height:16,frames:[{}]});
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(calls,['disabled']);
  });

  test(label+': a new canvas created while IndexedDB opens wins over stale recovery',async()=>{
    const state={width:0,height:0,projectGeneration:3,persistenceReady:false},counters={saved:0,asked:0,restored:0,deleted:0,disabled:0};
    let resolveRead;
    const context={state,setTimeout,clearTimeout,idbGetProject:()=>new Promise(resolve=>resolveRead=resolve),
      scheduleAutosave(){counters.saved++;},validateSavedProject:()=>true,
      AppConfirm:{ask:async()=>{counters.asked++;return true;}},
      restoreProject(){counters.restored++;},clearAutosave:async()=>{counters.deleted++;},
      disablePersistence(){counters.disabled++;},
      formatText:x=>x,t:x=>x};
    vm.createContext(context);
    vm.runInContext(getFunction(html,'initializePersistence'),context);
    const pending=context.initializePersistence();
    state.width=32;state.height=32;state.projectGeneration++;
    resolveRead({width:16,height:16,frames:[{}]});
    await pending;
    assert.equal(state.persistenceReady,true);
    assert.deepEqual(counters,{saved:1,asked:0,restored:0,deleted:0,disabled:0});
  });
  test(label+': a changed canvas is not overwritten after the restore prompt',async()=>{
    const state={width:0,height:0,projectGeneration:0,persistenceReady:false},counters={saved:0,restored:0,deleted:0};
    let respond;
    const context={state,setTimeout,clearTimeout,idbGetProject:async()=>({width:16,height:16,frames:[{}]}),
      scheduleAutosave(){counters.saved++;},validateSavedProject:()=>true,
      AppConfirm:{ask:()=>new Promise(resolve=>respond=resolve)},
      restoreProject(){counters.restored++;},clearAutosave:async()=>{counters.deleted++;},
      disablePersistence(){throw Error('unexpected failure');},
      formatText:x=>x,t:x=>x};
    vm.createContext(context);
    vm.runInContext(getFunction(html,'initializePersistence'),context);
    const pending=context.initializePersistence();
    for(let attempt=0;attempt<5&&!respond;attempt++) await new Promise(resolve=>setImmediate(resolve));
    assert.equal(typeof respond,'function');
    state.projectGeneration++;state.width=64;state.height=64;
    respond(true);
    await pending;
    assert.deepEqual(counters,{saved:1,restored:0,deleted:0});
  });

  test(label+': dismissing recovery continues the draft; only an explicit Start new discards it',async()=>{
    for(const discard of [false,true]){
      const saved={width:16,height:16,frames:[{}]},calls=[];
      let prompt;
      const context={state:{projectGeneration:1,width:0},setTimeout,clearTimeout,idbGetProject:async()=>saved,
        validateSavedProject:()=>true,formatText:x=>x,t:x=>x,
        AppConfirm:{ask:async options=>{prompt=options;return discard;}},
        restoreProject:project=>calls.push(project),clearAutosave:async()=>calls.push('discard'),
        scheduleAutosave:()=>calls.push('rewrite'),disablePersistence:()=>calls.push('disabled')};
      vm.runInNewContext(getFunction(html,'initializePersistence'),context);
      await context.initializePersistence();
      assert.deepEqual(calls,discard?['discard']:[saved]);
      // AppConfirm defaults to Cancel; Esc, backdrop and × also resolve false.
      assert.equal(prompt.cancelLabel,'restoreContinue');
      assert.equal(prompt.confirmLabel,'restoreNew');
      assert.equal(prompt.tone,'danger');
    }
  });
  test(label+': a failed resume does not delete a potentially recoverable draft',async()=>{
    const calls=[];
    const context={state:{projectGeneration:0,width:0},setTimeout,clearTimeout,idbGetProject:async()=>({width:3,height:5,frames:[{}]}),
      validateSavedProject:()=>true,formatText:x=>x,t:x=>x,AppConfirm:{ask:async()=>false},
      restoreProject(){throw Error('Could not allocate canvas');},clearAutosave:async()=>calls.push('discard'),
      scheduleAutosave:()=>calls.push('rewrite'),disablePersistence:()=>calls.push('disabled')};
    vm.runInNewContext(getFunction(html,'initializePersistence'),context);
    await context.initializePersistence();
    assert.deepEqual(calls,['disabled']);
  });
  test(label+': editing and export preferences schedule saves individually, not on re-render',()=>{
    const state={width:16,frames:[{},{}],tool:'pencil',brushSize:1,previewLoop:true,
      pngScale:1,spriteLayout:'horizontal',spriteColumns:1};
    const handlers={},saved=[];
    const controls={
      '[data-png-scale]':{pngScale:'8'},'[data-sprite-layout]':{spriteLayout:'grid'},'#spriteColumns':{}
    };
    const $=selector=>({dataset:controls[selector],addEventListener:(event,fn)=>{handlers[selector]=fn;}});
    const context={state,$,$$:selector=>controls[selector]?[$(selector)]:[],
      updateToolSummary(){},hideBrushPreview(){},updateSelectionOverlay(){},updatePreviewControls(){},
      updateExportPanel(){},announce(){},t:x=>x,canvas:{classList:{toggle(){}}},
      scheduleAutosave:()=>saved.push({...context.currentProjectSettings()})};
    const first=html.indexOf("      $$('[data-png-scale]').forEach(button => button.addEventListener");
    const end=html.indexOf("      $('#spritePreviewDetails').addEventListener",first);
    assert.ok(first>=0 && end>first);
    const functions=['currentProjectSettings','setTool','setBrushSize','togglePreviewLoop'];
    vm.runInNewContext(functions.map(name=>getFunction(html,name)).join('\n')+'\n'+html.slice(first,end),context);
    const change=[
      ['tool','eraser',()=>context.setTool('eraser')],
      ['brushSize',4,()=>context.setBrushSize(4)],
      ['previewLoop',false,()=>context.togglePreviewLoop()],
      ['pngScale',8,()=>handlers['[data-png-scale]']()],
      ['spriteLayout','grid',()=>handlers['[data-sprite-layout]']()],
      ['spriteColumns',2,()=>handlers['#spriteColumns']({target:{value:'2'}})]
    ];
    for(const [key,value,apply] of change){
      const previous=saved.length;
      apply();
      assert.equal(saved.length,previous+1,key+' alone must save');
      assert.equal(saved.at(-1)[key],value,key);
      if(key!=='previewLoop')apply();
      assert.equal(saved.length,previous+1,key+' no-op must not rewrite a draft');
    }
    context.setTool(state.tool,{announceChange:false});
    context.setBrushSize(state.brushSize,{announceChange:false});
    assert.equal(saved.length,change.length);
  });
  test(label+': a pending edit stays unsaved until its own write; obsolete timers cannot write a new project',async()=>{
    const state={width:16,projectGeneration:1,persistenceReady:true,persistenceAvailable:true,
      autosaveQueued:false,autosaveTimer:0,autosaveInFlight:false};
    const statuses=[],writes=[],timers=[];
    let complete;
    const context={state,document:{visibilityState:'visible'},AUTOSAVE_DELAY:700,
      window:{setTimeout:fn=>timers.push(fn)},clearTimeout(){},updateAutosaveStatus:mode=>statuses.push(mode),
      serializeProject:()=>state.projectGeneration,
      idbPutProject:project=>new Promise(resolve=>{writes.push(project);complete=resolve;})};
    vm.runInNewContext(getFunction(html,'performAutosave')+'\n'+getFunction(html,'scheduleAutosave'),context);
    const first=context.performAutosave();
    context.scheduleAutosave();
    complete();await first;
    assert.equal(statuses.at(-1),'saving','first write must not mark newer settings as saved');
    state.projectGeneration++;
    timers[0]();
    assert.deepEqual(writes,[1],'a stale timer does not save a replacement document');
    const current=context.performAutosave();complete();await current;
    assert.deepEqual(writes,[1,2]);
    assert.equal(statuses.at(-1),'saved');
  });

  test(label+': Help names limitations without exposing the app version in its heading',()=>{
    assert.match(html,/helpLimitsTitle: '機能と注意事項'/);
    assert.match(html,/helpLimitsTitle: 'Features and limitations'/);
    assert.doesNotMatch(html,/(v1\.0\.5の範囲|v1\.0\.5 scope)/);
  });
}
test('post-merge release workflow requires a successful verified build and version change',()=>{
  const workflow=fs.readFileSync(path.join(root,'.github/workflows/release-on-merge.yml'),'utf8');
  assert.match(workflow,/'on':\s*\n\s*pull_request:\s*\n\s*types: \[closed\]/);
  assert.match(workflow,/if: github\.event\.pull_request\.merged == true/);
  assert.match(workflow,/needs: verify/);
  assert.match(workflow,/app\.config\.json/);
  assert.match(workflow,/old_version=/);
  assert.match(workflow,/new_version=/);
  assert.match(workflow,/pull-requests: read/);
  assert.match(workflow,/CHANGELOG\.md/);
  assert.match(workflow,/--verify-tag/);
  assert.match(workflow,/--generate-notes/);
  assert.match(workflow,/gh release view/);
  assert.match(workflow,/git show-ref --verify/);
  assert.match(workflow,/contents: write/);
  assert.match(workflow,/dist\/index\.self-extract\.html/);
  assert.match(workflow,/permissions:\s*\n\s*contents: read/);
});
