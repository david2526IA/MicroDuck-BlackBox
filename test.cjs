const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test')
const src=fs.readFileSync(__dirname+'/BlackBox.html','utf8').split('<script>')[1].split('</script>')[0]
const {parse,review,clip,example}=new Function(src+';return {parse,review,clip,example}')()
const {rows,events}=parse(example())
test('Los estados persistentes generan un único evento',()=>{
 assert.deepEqual(events.map(e=>e.i),[370,400,405])
 assert.equal(events[0].label,'Control fuera de plazo ×2')
})
test('Pico anterior y ventana de cinco segundos',()=>{
 const {start,end,ranking}=review(rows,400)
 assert.deepEqual([start,end,ranking[0].name,ranking[0].at],[250,500,'right_knee',382])
 assert.equal(review(rows,0).ranking.length,0)
})
test('Recorte reimportable sin metadatos ni hora de arranque',()=>{
 const input=rows.map(r=>JSON.stringify({...r,t:r.t+100,serial:'secret',safety:{...r.safety,id:'secret'}})).join('\n')
 const out=clip(parse(input).rows,250,500)
 assert(!out.includes('secret'))
 const result=parse(out)
 assert.equal(result.rows.length,251)
 assert.equal(result.rows[0].t,0)
 assert.equal(result.rows.at(-1).t,5)
 assert.equal(result.events.find(e=>e.key==='fallen').i,150)
})
test('Detecta huecos, descarta líneas rotas y no inventa eventos',()=>{
 const raw=rows.filter((_,i)=>i<20||i>50).map(r=>JSON.stringify({...r,safety:undefined})).join('\n')
 const result=parse(raw+'\n{\n{}')
 assert.equal(result.bad,2);assert.equal(result.events.length,2)
 assert.match(result.events[0].label,/Hueco/)
})
test('Rechaza reinicios y entradas incompatibles',()=>{
 assert.throws(()=>parse(example()+'\n'+example()),/retrocede/)
 assert.throws(()=>parse('{}\nnull\n{"t":1}'),/15 valores/)
})
test('La demo sigue identificada después de reimportar',()=>{
 assert(parse(clip(rows,250,500)).rows.every(r=>r.synthetic))
})
test('La orientación se conserva en recortes y descarta vectores inválidos',()=>{
 const original=parse(clip(rows,350,450)).rows
 assert.deepEqual(original[50].safety.gravity,rows[400].safety.gravity)
 for(const gravity of [[0,0,0],[1,1,1],['0',0,-1],null]){
  const raw=rows.slice(0,2).map(r=>JSON.stringify({...r,safety:{gravity}})).join('\n')
  assert.equal(parse(raw).rows[0].safety.gravity,undefined)
 }
})
