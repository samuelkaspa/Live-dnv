const http=require("http"),fs=require("fs"),path=require("path");
const {WebSocketServer}=require("ws");
const {WebcastPushConnection}=require("tiktok-live-connector");
const server=http.createServer((q,r)=>{
  fs.readFile(path.join(__dirname,"index.html"),(e,d)=>{
    r.setHeader("Content-Type","text/html; charset=utf-8");r.end(e?"ok":d);
  });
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
