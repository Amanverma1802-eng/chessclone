const express=require('express');
const http=require('http');
const app=express();
const socket=require('socket.io');
const path=require('path');
const {Chess}=require('chess.js');


const server=http.createServer(app);
const io=socket(server);

const chess=new Chess();
let players={};
let currentplayer='W';

app.set('view-engine','ejs');
app.use(express.static(path.join(__dirname,'public')));

app.get('/',(req,res)=>{
  res.render('index.ejs');
})

io.on('connection',(uniquesocket)=>{
  console.log('New user connected');

    uniquesocket.on('churan',()=>{
      console.log("churan received");
      io.emit("churan paapdi");
    })

})

const port=3000;
server.listen(port,()=>{
  console.log(`Server is running on port http://localhost:${port}`);
})









