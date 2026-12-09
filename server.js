const http=require("http"),fs=require("fs"),path=require("path");
const {WebSocketServer}=require("ws");
const {WebcastPushConnection}=require("tiktok-live-connector");
const ICON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#7c3aed"/><path d="M150 210h60l80-70v232l-80-70h-60z" fill="#fff"/><path d="M330 200q40 56 0 112M370 170q70 86 0 172" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/></svg>';
const MANIFEST=JSON.stringify({name:"Leitor de Chat da Live",short_name:"Leitor Live",start_url:"/",scope:"/",display:"standalone",background_color:"#111111",theme_color:"#111111",icons:[{src:"/icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"},{src:"/icon.svg",sizes:"192x192",type:"image/svg+xml"},{src:"/icon.svg",sizes:"512x512",type:"image/svg+xml"}]});
const SW='self.addEventListener("fetch",()=>{});';
const server=http.createServer((q,r)=>{
  const p=q.url.split("?")[0];
  const send=(t,b)=>{r.setHeader("Content-Type",t);r.end(b)};
  if(p==="/manifest.json")return send("application/manifest+json",MANIFEST);
  if(p==="/icon.svg")return send("image/svg+xml",ICON);
  if(p==="/sw.js")return send("text/javascript",SW);
  fs.readFile(path.join(__dirname,"index.html"),(e,d)=>send("text/html; charset=utf-8",e?"ok":d));
});
const wss=new WebSocketServer({server});
wss.on("connection",(ws,req)=>{
  const user=new URL(req.url,"http://x").searchParams.get("user");
  if(!user)return ws.close();
  const send=o=>ws.readyState===1&&ws.send(JSON.stringify(o));
  const c=new WebcastPushConnection(user.replace(/^@/,""));
  c.connect().then(()=>send({system:"ok"})).catch(e=>{send({system:"erro: "+(e.message||e)});ws.close()});
  c.on("chat",d=>send({user:d.nickname||d.uniqueId,comment:d.comment}));
  c.on("disconnected",()=>ws.close());
  ws.on("close",()=>{try{c.disconnect()}catch(e){}});
});
server.listen(process.env.PORT||3000);
