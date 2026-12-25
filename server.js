const express=require('express'),http=require('http'),{Server}=require('socket.io'),crypto=require('crypto');
const app=express(),server=http.createServer(app),io=new Server(server,{maxHttpBufferSize:16000});
app.use(express.static('public'));const rooms=new Map();
io.on('connection',s=>{
 let code=null;function leave(){if(!code)return;const r=rooms.get(code);if(r){const other=r.host===s.id?r.guest:r.host;if(other)io.to(other).emit('left');rooms.delete(code);}s.leave(code);code=null;}
 s.on('create',()=>{leave();do{code=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));rooms.set(code,{host:s.id});s.join(code);s.emit('code',code);});
 s.on('join',v=>{if(typeof v!=='string')return;const c=v.toUpperCase(),r=rooms.get(c);if(!r||r.guest||code){s.emit('err','Sala não encontrada ou cheia.');return;}code=c;r.guest=s.id;s.join(c);io.to(r.host).emit('ready');});
 for(const event of ['config','state','input'])s.on(event,v=>{const r=rooms.get(code);if(!r||!r.guest)return;if(event==='input'&&s.id===r.guest)io.to(r.host).emit(event,v);else if(event!=='input'&&s.id===r.host)io.to(r.guest).emit(event,v);});
 s.on('disconnect',leave);
});server.listen(process.env.PORT||3000,'0.0.0.0');
