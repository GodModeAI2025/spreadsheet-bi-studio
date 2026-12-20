// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='saveToStorage,get book(){return workbook},evaluateSheet,renameSheet,parseCsvText,extractSheetTable,setCellValue,activeSheet,attach:setupRtcChannel'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function twoWindows(browser,localFile,source,action){
 for(const web of [false,true]){
  const context=await browser.newContext({viewport:{width:1280,height:940}})
  try{
   const target=web?'https://offline.invalid/example/index.html':localFile
   await context.route(/^https?:/,route=>route.request().url().split('?')[0]===target?route.fulfill({contentType:'text/html',body:source}):route.abort())
   const a=await context.newPage(),b=await context.newPage()
   for(const p of [a,b]){
    p.setDefaultTimeout(5800)
    p.on('dialog',d=>d.accept())
    await p.goto(target);await p.waitForTimeout(325)
   }
   const token='Synchronprobe841'
   const [menu,control]=await action(a,b,token)
   await b.bringToFront()
   await b.waitForFunction(t=>document.body.innerText.includes(t)||[...document.querySelectorAll('input,textarea')].some(e=>e.value===t),token)
   if(control==='#btnExpMd')await b.locator('[data-rec]').filter({hasText:token}).click()
   if(menu)await b.click(menu)
   const [file]=await Promise.all([b.waitForEvent('download'),b.click(control)])
   const data=fs.readFileSync(await file.path(),'utf8')
   assert.ok(data.includes(token),'Empfangener Inhalt fehlt im Export')
   if(control==='#io-exp')assert.doesNotMatch(data,/secretNote|secretIniBonus|SL-Detail/)
   console.log(web?'Gemeinsamer Testursprung OK':'Lokale Datei OK')
  }finally{await context.close()}
 }
}

const fileAction=async(a,b,token)=>{
  await a.click('td[data-r="1"][data-c="2"]')
  await a.fill('#formulaInput',token);await a.press('#formulaInput','Enter')
  return ['#btnData','#btnExportJson']
}
async function cellSwitch(browser,engine,url,width,touch){
 const context=await browser.newContext({hasTouch:touch,viewport:{width,height:900}})
 const log={engine,width,touch}
 try{
  await context.route(/^https?:/,r=>r.abort())
  const p=await context.newPage()
  p.setDefaultTimeout(7500)
  p.on('dialog',d=>d.accept())
  await p.goto(url);await p.waitForTimeout(300)
  const sheet={id:'legacy',name:'Breite Tabelle',rows:25,cols:52,cells:{A1:{raw:'Erste'},B1:{raw:'Zweite'},A2:{raw:'Links'},BA1:{raw:'Feld53'},BA2:{raw:'BA-Ende'}}}
  await p.click('#btnData')
  await p.setInputFiles('#fileJsonReplace',{name:'Bestand.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({activeSheetId:'legacy',sheets:[sheet]}))})
  await p.waitForSelector('#dataDialog',{state:'hidden'})
  await p.waitForTimeout(400)
  const read=async()=>[await p.innerText('#selectedAddr'),await p.inputValue('#formulaInput')]
  const hit=async(row,col,double=false)=>{
   const cell=p.locator('td[data-r="'+row+'"][data-c="'+col+'"]')
   await cell.evaluate(t=>t.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
   const r=await cell.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
   if(touch){await p.touchscreen.tap(x,y);if(double)await p.touchscreen.tap(x,y)}
   else if(double)await p.mouse.dblclick(x,y)
   else await p.mouse.click(x,y)
   if(double&&!await p.locator('.cell-editor').count()){
    log.keyboardFallback=true
    await p.press('#gridShell','F2')
   }
   if(double)assert.equal(await cell.locator('.cell-editor').count(),1)
  }
  await hit(0,0,true)
  await hit(0,1)
  log.neighbor=await read()
  await hit(1,52,true)
  await p.fill('.cell-editor','Bearbeitet')
  await p.locator('#gridShell').evaluate(s=>s.scrollLeft=0)
  assert.equal(await p.inputValue('.cell-editor'),'Bearbeitet')
  await hit(1,0);log.far=await read()
  await p.fill('#formulaInput','Zielwert');await p.press('#formulaInput','Enter')
  await p.waitForTimeout(600)
  await p.reload();await p.waitForSelector('td[data-c="52"]')
  await hit(1,52,true)
  await p.fill('.cell-editor','Abbruch');await p.keyboard.press('Escape')
  await p.click('#btnData')
  const [f]=await Promise.all([p.waitForEvent('download'),p.click('#btnExportJson')])
  const cells=JSON.parse(fs.readFileSync(await f.path(),'utf8')).sheets[0].cells
  log.export=[cells.A1.raw,cells.B1.raw,cells.A2.raw,cells.BA2.raw]
  {
   assert.deepEqual(log.neighbor,['B1','Zweite'])
   assert.deepEqual(log.far,['A2','Links'])
   assert.deepEqual(log.export,['Erste','Zweite','Zielwert','Bearbeitet'])
  }
  return log
 }finally{await context.close()}
}
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
  if(profile==='absent')await p.addInitScript(()=>{
    Object.defineProperty(window,'toolManager',{value:undefined})
    Object.defineProperty(document,'modelContext',{value:undefined})
  })
  if(['draft','chrome','both'].includes(profile))await p.addInitScript(mode=>{
    // Testdoubles für die beiden Plattformprofile, niemals in der Anwendung
    window.registered=[]
    if(mode!=='chrome')Object.defineProperty(window,'toolManager',{value:{registerTool:t=>registered.push(['draft',t])}})
    if(mode!=='draft')Object.defineProperty(document,'modelContext',{value:{registerTool:t=>registered.push(['chrome',t])}})
  },profile)
  await p.goto(url);await p.waitForTimeout(150)
  assert.ok(await p.evaluate(()=>!!window.testApi),errors.join('\n'))
  return p
 }
 try{
 {
  const p=await page()
  p.setDefaultTimeout(13000)
  p.removeAllListeners('dialog');p.on('dialog',d=>d.accept())
  const file=async(id,text,ok=true)=>{
   if(!await p.isVisible('#dataDialog'))await p.click('#btnData')
   const csv=id==='fileCsvImport'
   await p.setInputFiles('#'+id,{name:csv?'Tabelle.csv':'Mappe.json',mimeType:csv?'text/csv':'application/json',buffer:Buffer.from(text)})
   if(ok)await p.locator('#dataDialog').waitFor({state:'hidden'})
   else {
    await p.locator('#dataDialog .dialog-notice').filter({hasText:'3000 Zeilen und 100 Spalten'}).waitFor()
    await p.keyboard.press('Escape')
   }
  }
  const csv=async()=>{
   await p.click('#btnData')
   const [f]=await Promise.all([p.waitForEvent('download'),p.click('#btnExportCsv')])
   const text=fs.readFileSync(await f.path(),'utf8')
   await p.keyboard.press('Escape');return text
  }
  const value=async(r,c)=>p.innerText('td[data-r="'+(r-1)+'"][data-c="'+(c-1)+'"]')
  const book=()=>p.evaluate(()=>JSON.stringify(testApi.book))
  const row=(n,last)=>Array(n-1).fill('x').concat(last).join(';')
  await file('fileCsvImport',row(53,'Feld53')+'\r\n'+row(53,'BA-Ende'))
  assert.equal(await value(2,53),'BA-Ende')
  const out=await csv()
  assert.match(out,/;Feld53\n/);assert.match(out,/;BA-Ende$/);assert.doesNotMatch(out,/#REF!/)
  const legacy=JSON.parse(await book())
  legacy.sheets.at(-1).cols=52
  await file('fileJsonReplace',JSON.stringify(legacy))
  assert.equal(await value(1,53),'Feld53')
  await p.waitForTimeout(500);await p.reload();await p.waitForFunction(()=>testApi.activeSheet().cells.BA2)
  assert.equal(await value(2,53),'BA-Ende')
  await p.click('#btnAddCol');assert.equal(await value(2,53),'BA-Ende')
  await file('fileCsvImport',out)
  assert.equal(await value(2,53),'BA-Ende')
  await file('fileCsvImport','Spalte;Menge\r\n\r\n'+row(53,'17'))
  assert.equal(await value(3,53),'17')
  assert.deepEqual(await p.evaluate(()=>{
   const {extractSheetTable,activeSheet,evaluateSheet,setCellValue}=testApi
   setCellValue(3,0,'=SUM(BA2:BA3)')
   const sheet=activeSheet()
   return [extractSheetTable(sheet).rows[0][52],evaluateSheet(sheet).evalCell('A4').value,evaluateSheet(sheet).evalCell('CW1').error]
  }),[17,17,'#REF!'])
  await file('fileCsvImport',Array.from({length:201},(_,i)=>'Zeile;Ende-'+(i+1)).join('\r\n'))
  await p.click('#btnAddRow');assert.equal(await value(201,2),'Ende-201')
  await file('fileCsvImport',row(100,'CV-Ende'))
  assert.equal(await value(1,100),'CV-Ende');assert.ok(await p.isDisabled('#btnAddCol'))
  assert.match(await p.innerText('#sizeHint'),/Spaltenlimit/)
  const paste=text=>p.evaluate(text=>{
   const event=new Event('paste',{bubbles:true,cancelable:true})
   Object.defineProperty(event,'clipboardData',{value:{getData:()=>text}})
   document.querySelector('#gridShell').dispatchEvent(event)
  },text)
  await p.click('td[data-r="0"][data-c="98"]')
  await paste('71\t=CU1+1');assert.equal(await value(1,100),'72')
  for(const [name,want] of [['Rückgängig','CV-Ende'],['Wiederholen','72']]){
   const btn=p.getByRole('button',{name,exact:true})
   assert.equal(await btn.locator('svg').getAttribute('width'),'20')
   await btn.press('Enter');assert.equal(await value(1,100),want)
  }
  await p.waitForTimeout(550)
  const saved=await book()
  await paste('1\t2\t3');assert.equal(await book(),saved)
  await file('fileCsvImport','A;B\n'+row(101,'CW'),false)
  await file('fileCsvImport','x\n'.repeat(3001),false)
  for(const id of ['fileJsonReplace','fileJsonMerge']){
   const over=JSON.parse(saved)
   over.sheets[0].cells.A1={raw:'unzulässig'}
   over.sheets.at(-1).cells.CW1={raw:'unzulässig'}
   await file(id,JSON.stringify(over),false)
   delete over.sheets.at(-1).cells.CW1;over.sheets.at(-1).rows=3001
   await file(id,JSON.stringify(over),false)
  }
  assert.equal(await book(),saved)
  await file('fileCsvImport','x\n'.repeat(2999)+'Ende')
  assert.equal(await value(3000,1),'Ende');assert.ok(await p.isDisabled('#btnAddRow'))
  assert.match(await p.innerText('#sizeHint'),/Zeilenlimit/)
  await p.waitForTimeout(650);await p.reload();await p.waitForFunction(()=>testApi.activeSheet().rows===3000)
  assert.equal(await value(3000,1),'Ende')
  await p.context().close()
 }
 for(const width of [320,390,1360])await cellSwitch(browser,engine,url,width,width<500)
 await twoWindows(browser,url,src,fileAction)
 if(engine==='chromium'){
  const leader=await page('rtc'),visitor=await page('rtc')

  for(const tab of [leader,visitor]){
   await tab.setViewportSize({width:320,height:820})
   await tab.click('#btnCollab');await tab.fill('#iceUrl','')
   assert.match(await tab.textContent('#rtcProgress'),/Nicht verbunden/)
   assert.ok(await tab.isDisabled('#rtcDisconnect'))
  }
  await visitor.fill('#rtcRemoteSdp','{}');await visitor.click('#btnRtcAcceptOffer')
  await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.includes('vollständige Angebot'))
  for(let i=0;i<2;i++){
   await leader.click('#btnRtcCreateOffer');await leader.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Angebot bereit'))
   await visitor.fill('#rtcRemoteSdp',await leader.inputValue('#rtcLocalSdp'))
   await visitor.click('#btnRtcAcceptOffer');await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Antwort bereit'))
   await leader.fill('#rtcRemoteSdp',await visitor.inputValue('#rtcLocalSdp'));await leader.click('#btnRtcApplyAnswer')
   for(const tab of [leader,visitor]){
    await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nachrichtenkanal offen'))
    assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
   }
   await leader.click('#rtcDisconnect')
   for(const tab of [leader,visitor])await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nicht verbunden'))
  }
  await visitor.context().close();await leader.context().close()
 }
 if(engine==='chromium')for(const network of ['tabs','rtc']){
  const host=await page(network),guest=await page(network,network==='tabs'?host.context():undefined)
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  const both=[host,guest]
  if(network==='rtc'){await connect();await guest.waitForFunction(()=>packets.length)}
  const disconnect=async()=>{
   if(network==='rtc'){
    for(const t of both)await t.evaluate(()=>peer.close())
    await guest.waitForFunction(()=>link.readyState==='closed')
   }
  }
  const cell=(t,r)=>t.click('td[data-r="'+r+'"][data-c="2"]')
  await cell(host,1);await host.fill('#formulaInput','91444')
  await cell(guest,2);await guest.fill('#formulaInput','82222');await guest.press('#formulaInput','Enter')
  await host.waitForFunction(()=>testApi.activeSheet().cells.C3.raw==='82222')
  assert.equal(await host.inputValue('#formulaInput'),'91444')
  await host.press('#formulaInput','Enter')
  await guest.waitForFunction(()=>testApi.activeSheet().cells.C2.raw==='91444')
  for(const [i,t] of both.entries()){await cell(t,1);await t.fill('#formulaInput',i?'81111':'82222')}
  if(network==='rtc')await disconnect()
  await host.press('#formulaInput','Enter');await guest.press('#formulaInput','Enter')
  if(network==='rtc')await connect()
  for(const t of both)await t.waitForFunction(()=>document.querySelectorAll('#cellChoices button').length===2)
  await guest.locator('#cellChoices button').filter({hasText:'81111'}).click()
  for(const t of both)await t.waitForFunction(()=>!document.querySelector('#cellChoices button')&&testApi.activeSheet().cells.C2.raw==='81111')
  await cell(guest,1);await guest.press('#gridShell','F2');await guest.fill('.cell-editor','987654')
  host.removeAllListeners('dialog');host.on('dialog',d=>d.accept())
  await host.getByText('Blatt löschen',{exact:true}).click()
  await guest.waitForFunction(()=>testApi.book.sheets.length===1)
  await guest.keyboard.press('Enter')
  await disconnect();await guest.waitForTimeout(460);await guest.reload();await guest.waitForTimeout(200)
  assert.equal(await guest.evaluate(()=>testApi.activeSheet().cells.A1.raw),'Kostenstelle')
  await guest.click('#syncConflicts')
  assert.match(await guest.textContent('dialog[open]'),/987654/)
  await host.context().close();if(network==='rtc')await guest.context().close()
 }
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 assert.match(await p.locator('[data-fn]').allTextContents().then(x=>x.join(' ')),/SUM · Summe.*AVG · Durchschnitt.*IF · Wenn/)
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 const expected={"get_sheet_overview": ["sheets", "cells"]}
 const absent=await page('absent')
 assert.equal(await absent.evaluate(()=>!!window.toolManager||!!document.modelContext),false)
 await absent.context().close()
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    const data=[]
    for(const [kind,x] of registered){
      const props=kind==='draft'?x.naturalLanguageProperties:x
      const input=x.name==='check_json'?{json:'{"private":"SYNTHETIC_1729"}'}:{}
      const value=await x.execute(input)
      data.push({kind,name:x.name,props:JSON.parse(JSON.stringify(props)),value})
      if(x.name==='check_json'&&(await x.execute({json:'{'})).valid!==false)throw Error('JSON')
    }
    return data
  })
  assert.deepEqual(results.map(x=>x.name).sort(),Object.keys(expected).sort())
  for(const {kind,name,props,value} of results){
   assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(props.description.length)
   const {inputSchema:input,outputSchema:output}=props
   assert.equal(input.type,'object');assert.equal(input.additionalProperties,false)
   assert.deepEqual(input.required,name==='check_json'?['json']:[])
   assert.deepEqual(Object.keys(input.properties),input.required)
   assert.equal(output.type,'object');assert.equal(output.additionalProperties,false)
   assert.deepEqual(Object.keys(output.properties).sort(),[...expected[name]].sort())
   assert.deepEqual(output.required.sort(),[...expected[name]].sort())
   assert.deepEqual(Object.keys(value).sort(),[...expected[name]].sort())
   for(const key of expected[name]){
    const flag=key==='requested'||key==='valid'
    assert.equal(output.properties[key].type,flag?'boolean':'integer')
    if(flag)assert.equal(value[key],key==='valid')
    else assert.ok(Number.isSafeInteger(value[key])&&value[key]>=0)
   }
   assert.equal(props.annotations.readOnlyHint,!('requested' in value))
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 const grid=await page()
 for(const [id,name] of [['Bold','Fett'],['Currency','Euro'],['Percent','Prozent'],['Number','Zahl']]){
   const fmt=grid.locator('#fmt'+id);assert.equal(await fmt.innerText(),name)
   const prev=await fmt.getAttribute('aria-pressed')
   await fmt.press('Enter');assert.notEqual(await fmt.getAttribute('aria-pressed'),prev)
   await fmt.press('Enter');assert.equal(await fmt.getAttribute('aria-pressed'),prev)
 }
 for(const width of [320,390,1360]){
  await grid.setViewportSize({width,height:800})
  const press=k=>grid.keyboard.press(k)
  const focus=()=>grid.evaluate(()=>document.activeElement.id||document.activeElement.tagName)
  await grid.focus('#gridShell')
  for(let i=0;i<11;i++)await press('ArrowRight')
  assert.equal(await grid.getAttribute('.selected','data-c'),'11')
  await press('Escape');await press('Shift+Tab')
  assert.equal(await focus(),engine==='webkit'?'formulaInput':'btnAddCol')
  await press('Tab');assert.equal(await focus(),'gridShell')
  assert.ok(await grid.evaluate(()=>parseFloat(getComputedStyle(document.activeElement).outlineWidth)>0))
  await press('F2');await grid.fill('.cell-editor','verwerfen');await press('Escape')
  assert.doesNotMatch(await grid.textContent('.selected'),/verwerfen/)
  await press('Enter');await grid.fill('.cell-editor','erhalten');await press('Enter')
  assert.equal(await focus(),'gridShell')
  await press('ArrowUp');assert.equal(await grid.textContent('.selected'),'erhalten')
  await press('Tab');assert.ok(await grid.evaluate(()=>!!document.activeElement.closest('.sheet-tabs-bar')))
  await press('Shift+Tab');assert.equal(await focus(),'gridShell')
  await press('F2');await grid.fill('.cell-editor','Tab');await press('Shift+Tab')
  assert.equal(await focus(),engine==='webkit'?'formulaInput':'btnAddCol');assert.equal(await grid.textContent('.selected'),'Tab')
 }
 await grid.context().close()
 const broken=await page()
 await broken.evaluate(()=>testApi.setCellValue(1,2,'=1/0'))
 for(const view of ['bi','pivot']){
   await broken.click('[data-view='+view+']')
   assert.match(await broken.textContent('#'+view+'Issues'),/Teilergebnis.*Fehler \(1\) C2 #DIV\/0!/)
   assert.match(await broken.textContent(view==='bi'?'#kpiGrid':'#pivotTable'),/591.900/)
 }
 const [csvFile]=await Promise.all([broken.waitForEvent('download'),broken.click('#btnExportPivotCsv')])
 assert.match(fs.readFileSync(await csvFile.path(),'utf8'),/Gesamt.*11.*591900[\s\S]*Teilergebnis.*C2/)
 await broken.context().close()
 const narrow=await page()
 for(const width of [320,390]){
  await narrow.setViewportSize({width,height:800})
  for(const view of ["pivot"]){
   await narrow.locator('[data-view="'+view+'"]').first().click()
   const region=narrow.locator('[role=region][aria-label*="horizontal"]:visible').first()
   await region.locator('td,th').first().waitFor({state:'attached'})
   await region.focus()
   await narrow.keyboard.press('ArrowRight')
   assert.ok(await region.evaluate(r=>r.clientWidth<=innerWidth&&r.scrollWidth>=r.clientWidth&&
     [...r.querySelectorAll('td,th')].every(c=>!c.offsetWidth||c.offsetWidth>=4*parseFloat(getComputedStyle(c).fontSize))&&
     document.documentElement.scrollWidth<=innerWidth+1))
  }
 }
 await narrow.selectOption('#pvAgg','AVG')
 const total=()=>narrow.locator('#pivotTable .total-row td').nth(2).textContent()
 assert.equal(await total(),'52.825')
 await narrow.evaluate(()=>{
   const sheet=testApi.activeSheet()
   sheet.cells={B1:{raw:'Gruppe'},C1:{raw:'Zahl'},B2:{raw:'Ost'},C2:{raw:'0',fmt:'currency'},B3:{raw:'Ost'},C3:{raw:'9'},B4:{raw:'West'},C4:{raw:'21'},B5:{raw:'Ost'},C5:{raw:''},B6:{raw:'Ost'},C6:{raw:'12x'}}
 })
 for(const [agg,expected] of Object.entries({SUM:'30',COUNT:'3',AVG:'10',MAX:'21',MIN:'0'})){
  await narrow.selectOption('#pvAgg',agg);assert.equal(await total(),expected)
 }
 await narrow.selectOption('#pvAgg','AVG');await narrow.fill('#pvFilter','Ost');assert.equal(await total(),'4,5')
 assert.equal(await narrow.evaluate(()=>testApi.activeSheet().cells.C2.fmt),'currency')
 const csv=narrow.waitForEvent('download');await narrow.click('#btnExportPivotCsv')
 assert.match(fs.readFileSync(await (await csv).path(),'utf8'),/Gesamt";2;4,5/)
 await narrow.context().close()
 assert.deepEqual(await p.evaluate(()=>{
 const {book,evaluateSheet,parseCsvText,extractSheetTable}=testApi
 const [a,b]=book.sheets;b.name='Daten 2';b.cells={A1:{raw:'20'},A2:{raw:'4'}}
 a.cells=Object.fromEntries(["Betrag","=SUM('Daten 2'!A1:A2)","=A2+1","=AVG(A2:A3)","=MIN(A2:A3)","=MAX(A2:A3)","=COUNT(A2:A3)","=IF(A2>0;ROUND(-1.25;1);0)","=A10","=A9","=A2 7"].map((raw,i)=>['A'+(i+1),{raw}]))
 const first=extractSheetTable(a).rows.map(r=>r[0]);b.cells.A1.raw='35'
 return [first,evaluateSheet(a).evalCell('A2').value,parseCsvText('A,B,C\n"C\n""D""",,2')]
 }),[[24,25,24.5,24,25,2,-1.3,'#ZIRKEL!','#ZIRKEL!','#FEHLER!'],39,[['A','B','C'],['C\n"D"','','2']]])
 assert.deepEqual(await p.evaluate(()=>{
   const {book,evaluateSheet,renameSheet,parseCsvText}=testApi
   const [a,b]=book.sheets
   a.cells.B1={raw:"=IF(1,IF(0,B1,A2),1/0)"}
   a.cells.B2={raw:'=WENN(0;1/0;"Daten 2!A1")'}
   a.cells.B3={raw:"=IF(1,1/0,3)"}
   renameSheet(b,"Daten '24")
   return ['A2','B1','B2','B3'].map(k=>evaluateSheet(a).evalCell(k).value).concat([parseCsvText('"a;b;c",d\n1,2')])
 }),[39,39,'Daten 2!A1','#DIV/0!',[['a;b;c','d'],['1','2']]])
 await p.reload();await p.waitForTimeout(180);await p.evaluate(()=>testApi.setCellValue(1,2,'35'))
 await click('[data-view=bi]');assert.ok(await p.locator('#chartSvgHost svg').count())
 await click('[data-view=pivot]');assert.ok((await txt('#pivotTable')).length>10)
 await p.waitForTimeout(310);await p.reload();await p.waitForFunction(()=>testApi.activeSheet().cells.C2.raw==='35')

 if(engine==='chromium'){
  const tab=await page('',p.context())
  await fill('#workbookTitle','Tabvergleich')
  await tab.waitForFunction(()=>document.querySelector('#workbookTitle').value==='Tabvergleich')
  await p.evaluate(()=>testApi.setCellValue(1,2,'36'))
  await tab.waitForFunction(()=>testApi.activeSheet().cells.C2.raw==='36')
  await click('#btnUndo')
  await tab.waitForFunction(()=>testApi.activeSheet().cells.C2.raw==='35')
  await click('#btnRedo')
  await tab.waitForFunction(()=>testApi.activeSheet().cells.C2.raw==='36')
  await tab.close()
  const host=await page('rtc'),guest=await page('rtc')
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  await connect()
  await host.fill('#workbookTitle','Titel via WebRTC')
  await guest.waitForFunction(()=>testApi.book.title==='Titel via WebRTC')
  await host.evaluate(()=>link.send('{'))
  await host.waitForTimeout(140)
  await Promise.all([host.evaluate(()=>testApi.setCellValue(2,2,'101')),guest.evaluate(()=>testApi.setCellValue(3,2,'202'))])
  for(const p of [host,guest])await p.waitForFunction(()=>testApi.activeSheet().cells.C3.raw==='101'&&testApi.activeSheet().cells.C4.raw==='202')
  const removed=await host.evaluate(()=>testApi.activeSheet().id)
  host.removeAllListeners('dialog');host.on('dialog',d=>d.accept())
  await host.getByText('Blatt löschen',{exact:true}).click()
  await guest.waitForFunction(id=>!testApi.book.sheets.some(x=>x.id===id),removed)
  await guest.fill('#workbookTitle','Nach Löschen')
  await host.waitForFunction(()=>testApi.book.title==='Nach Löschen')
  assert.ok(await host.evaluate(id=>!testApi.book.sheets.some(x=>x.id===id),removed))
  await host.evaluate(()=>link.close());await guest.waitForFunction(()=>link.readyState==='closed')
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
  await connect()
  await guest.waitForFunction(()=>packets.length>0)
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
 }

 // Testdoubles for both storage backends, scoped to this temporary page.
 const mouse=await page()
 const cellAt=row=>mouse.locator('td[data-r="'+row+'"][data-c="2"]')
 await cellAt(0).click();await cellAt(2).click()
 assert.equal(await mouse.locator('.cell-editor').count(),0)
 for(const row of [0,2,9]){
  const cell=cellAt(row),value=await cell.innerText()
  await cell.dblclick()
  assert.equal(await cell.locator('.cell-editor').count(),1)
  await mouse.fill('.cell-editor','Abbruch')
  await mouse.keyboard.press('Escape')
  assert.equal(await cell.innerText(),value)
 }
 await cellAt(2).dblclick();await mouse.fill('.cell-editor','78001');await mouse.keyboard.press('Enter')
 await mouse.waitForTimeout(510);await mouse.reload()
 await mouse.waitForFunction(()=>testApi.activeSheet().cells.C3.raw==='78001')
 await cellAt(9).click();await mouse.press('#gridShell','F2');await mouse.keyboard.press('Escape')
 await mouse.setViewportSize({width:320,height:820})
 await cellAt(9).click();await mouse.fill('#formulaInput','57201');await mouse.press('#formulaInput','Enter')
 assert.equal(await mouse.evaluate(()=>testApi.activeSheet().cells.C10.raw),'57201')
 await mouse.click('[data-view=bi]')
 for(const mode of ['bar','line','donut']){
  await mouse.selectOption('#biChartType',mode)
  assert.ok(await mouse.locator('#chartSvgHost').evaluate(el=>{
   const text=el.querySelector('text')
   return document.documentElement.scrollWidth<=innerWidth+1&&el.scrollWidth>el.clientWidth&&text.getBoundingClientRect().height>10
  }))
 }
 await mouse.selectOption('#biChartType','line')
 const hostChart=mouse.locator('#chartSvgHost')
 const bounds=()=>hostChart.evaluate(host=>{
  const svg=host.querySelector('svg'),area=svg.getBoundingClientRect()
  return Array.from(svg.querySelectorAll('text')).filter(el=>{
   const box=el.getBoundingClientRect()
   return box.left<area.left-.5||box.right>area.right+.5
  }).map(el=>el.textContent)
 })
 for(const width of [320,390,1366]){
  await mouse.setViewportSize({width,height:820})
  assert.deepEqual(await bounds(),[])
  if(width<600){
   assert.ok(await mouse.isVisible('#chartHint'))
   await hostChart.evaluate(el=>{el.scrollLeft=0;el.focus()})
   await mouse.keyboard.press('ArrowRight')
   await mouse.waitForFunction(()=>document.querySelector('#chartSvgHost').scrollLeft>0,null,{timeout:1500})
   await mouse.keyboard.press('ArrowLeft')
   await mouse.waitForFunction(()=>document.querySelector('#chartSvgHost').scrollLeft===0,null,{timeout:1500})
  }
 }
 await mouse.click('[data-view=grid]')
 const longLabels=['Erste Kategorie mit Umlauten ÄÖÜ und langen Wörtern','Dezember und der lange Abschluss des Geschäftsjahres']
 for(const [i,row] of [1,12].entries()){
  await mouse.locator('td[data-r="'+row+'"][data-c="0"]').click()
  await mouse.fill('#formulaInput',longLabels[i]);await mouse.press('#formulaInput','Enter')
 }
 await mouse.click('[data-view=bi]')
 for(const mode of ['bar','line']){
  await mouse.selectOption('#biChartType',mode)
  assert.deepEqual(await bounds(),[])
  for(const label of longLabels)assert.ok((await hostChart.textContent()).includes(label))
 }
 await mouse.context().close()
 const linkSource=await page()
 await linkSource.fill('#workbookTitle','Linkprobe')
 await linkSource.waitForTimeout(500)
 await linkSource.click('#btnCollab');await linkSource.click('#btnShareHash')
 await linkSource.waitForFunction(()=>document.querySelector('#shareHashOut').value.includes('#snap='))
 const sharedLink=await linkSource.inputValue('#shareHashOut')
 assert.ok(sharedLink.startsWith(url+'#snap='))
 await linkSource.context().close()
 for(const withData of [true,false]){
  const target=await page()
  if(withData){
   await target.fill('#workbookTitle','Vorher')
   await target.waitForTimeout(500)
   await target.goto(url+'?open=1'+sharedLink.slice(url.length))
   await target.waitForTimeout(400)
   assert.equal(await target.evaluate(()=>testApi.book.title==='Linkprobe'),false)
  }
  target.removeAllListeners('dialog');target.on('dialog',d=>d.accept())
  await target.goto(url+'?open=2'+sharedLink.slice(url.length))
  const transferred=t=>t.waitForFunction(()=>!location.hash&&testApi.book.title==='Linkprobe')
  await transferred(target);await target.reload();await transferred(target)
  const other=await page('',target.context());await transferred(other)
  const backup=other.waitForEvent('download')
  await other.locator('#btnExportJson').evaluate(b=>b.click())
  const content=fs.readFileSync(await (await backup).path(),'utf8')
  assert.match(content,/Linkprobe/)
  await target.context().close()
 }
 const denied=await page()
 await denied.evaluate(async()=>{
   const fail=()=>{throw new DOMException('Test','QuotaExceededError')}
   IDBDatabase.prototype.transaction=fail
   Storage.prototype.setItem=fail
   await testApi.saveToStorage(testApi.book)
 })
 assert.ok(await denied.isVisible('#writeProblem'))
 assert.doesNotMatch(await denied.locator('body').innerText(),/Lokal gespeichert/)
 await denied.context().close()
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
