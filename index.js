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

  if(!players.white){
    players.white=uniquesocket.id;
    uniquesocket.emit('player color','w');
  }
  else if(!players.black){
    players.black=uniquesocket.id;
    uniquesocket.emit('player color','b');
  }
  else{
    uniquesocket.emit('spectator');
  }

    uniquesocket.on('disconnect',()=>{
      if(uniquesocket.id===players.white){
        delete players.white;
      }
      else if(uniquesocket.id===players.black){
        delete players.black;
      }
    })

    uniquesocket.on('move',(move)=>{
      try{
        if(chess.turn()==='W' && uniquesocket.id!== players.white)
        {
          return;
        }
        if(chess.turn()==='B' && uniquesocket.id!== players.black)
        {
          return;
        }

        const result=chess.move(move);
        if(result){
          currentplayer=chess.turn();
          io.emit('move',move);
        }
      }
      catch(err){

      }
    })

})

const port=3000;
server.listen(port,()=>{
  console.log(`Server is running on port http://localhost:${port}`);
})









