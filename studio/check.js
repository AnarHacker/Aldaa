let libs,sqlite;
const rawFetch=self.fetch.bind(self);
let downloaded=0;
self.fetch=async(input,opts)=>{
 const url=String(input);
 if(!/\/(llvm\.core\.wasm|llvm-resources\.tar)$/.test(url))return rawFetch(input,opts);
 const res=await rawFetch(url+'.pack');
 if(!res.ok)throw Error('Compiler download failed. Refresh and try again.');
 const meter=new TransformStream({transform(chunk,ctl){
  downloaded+=chunk.length;
  if(location.search)postMessage({progress:downloaded});
  ctl.enqueue(chunk)
 }});
 return new Response(res.body.pipeThrough(meter).pipeThrough(new DecompressionStream('gzip')),{headers:{'Content-Type':url.endsWith('wasm')?'application/wasm':'application/octet-stream'}})
};
async function clang(code,cpp){
 const {runClang}=await import('./bundle.js');
 const file=cpp?'main.cpp':'main.c',decoder=new TextDecoder();
 let log='',failed=false;
 try{await runClang([cpp?'clang++':'clang','-fsyntax-only','-Wall','-Wextra','-fno-color-diagnostics',cpp?'-std=c++17':'-std=c17',file],{[file]:code},{stderr:b=>{if(log.length<50000)log+=b?decoder.decode(b,{stream:true}):decoder.decode()}})}
 catch(e){failed=true;if(!log)throw e}
 const issues=[];
 for(const line of log.split('\n')){
 const m=line.match(/^(.+?):(\d+):(\d+): (fatal error|error|warning|note): (.*)$/);
 if(m){const local=m[1].endsWith(file);issues.push({level:m[4].replace('fatal ',''),line:local?+m[2]:null,col:local?+m[3]:null,message:(local?'':m[1]+' ')+m[5]})}
 }
 if((failed||/error:/.test(log))&&!issues.some(x=>x.level==='error'))throw Error(log.slice(0,500)||'Clang failed');
 return issues
}
async function js(code){
 if(!libs){importScripts('typescript.js');libs=await (await fetch('libs.json')).json()}
 const opts={checkJs:true,allowJs:true,noEmit:true,skipLibCheck:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,types:[],lib:['lib.es2022.d.ts','lib.dom.d.ts']};
 const read=f=>f==='input.js'?code:Object.hasOwn(libs,f)?libs[f]:undefined;
 const host={getSourceFile(f,v){const s=read(f);if(s!==undefined)return ts.createSourceFile(f,s,v)},getDefaultLibFileName:()=> 'lib.es2022.d.ts',writeFile(){},getCurrentDirectory:()=>'',getDirectories:()=>[],fileExists:f=>read(f)!==undefined,readFile:read,getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'};
 return ts.getPreEmitDiagnostics(ts.createProgram(['input.js'],opts,host)).map(d=>{
 const pos=d.file?.getLineAndCharacterOfPosition(d.start||0);
 return {line:pos?pos.line+1:null,col:pos?pos.character+1:null,message:'TS'+d.code+' '+ts.flattenDiagnosticMessageText(d.messageText,'\n'),level:'error'}
 })
}
async function sql(code){
 if(!sqlite){importScripts('sql-wasm.js');sqlite=await initSqlJs()}
 const db=new sqlite.Database(),iter=db.iterateStatements(code);
 let offset=0,count=0;
 try{
 for(;;){
 const next=iter.next();if(next.done)break;
 const s=next.value,part=s.getSQL();
 if(++count>250)throw Error('Limit of 250 statements');
 if(!/^\s*(SELECT|EXPLAIN|VALUES)\b/i.test(part))s.run();
 offset+=part.length
 }
 return []
 }catch(e){
 const rest=code.slice(offset),t=e.message.match(/near "([^"]+)"/)?.[1]||e.message.match(/no such (?:column|table): (.+)/)?.[1];
 const pos=t?rest.indexOf(t):-1,before=code.slice(0,offset+(pos>=0?pos:rest.match(/^\s*/)[0].length));
 return [{level:'error',line:before.split('\n').length,col:before.length-before.lastIndexOf('\n'),message:'Approximate location · '+e.message}]
 }finally{db.close()}
}
self.onmessage=async({data:{code,lang}})=>{
 try{let issues=await (lang==='SQL'?sql(code):lang==='JavaScript'?js(code):clang(code,lang==='C++'));postMessage({issues:issues.slice(0,80)})}
 catch(e){postMessage({failure:String(e)})}
}
