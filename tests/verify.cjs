// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='saveToStorage,get book(){return workbook},evaluateSheet,renameSheet,parseCsvText,extractSheetTable,setCellValue,activeSheet,attach:setupRtcChannel'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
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
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    let data=[]
    for(const [kind,x] of registered){
      const schema=(kind==='draft'?x.naturalLanguageProperties:x).inputSchema
      data.push([kind,x.name,schema.type,await x.execute({json:'{"demo":1}'})])
    }
    return data
  })
  assert.equal(results.length,1)
  assert.equal(new Set(results.map(r=>r[1])).size,results.length)
  for(const [kind,name,type,result] of results){
   assert.equal(type,'object');assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(result&&Object.values(result).every(v=>['number','boolean'].includes(typeof v)),name)
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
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
  await host.evaluate(()=>link.close());await guest.waitForFunction(()=>link.readyState==='closed')
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
  await connect()
  await guest.waitForFunction(()=>packets.length>0)
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
 }

 // Testdoubles for both storage backends, scoped to this temporary page.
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
