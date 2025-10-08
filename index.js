import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

let players = { white: null, black: null };
let boardstate = null;

io.on("connection", (socket) => {
  if (!players.white) {
    players.white = socket.id;
    socket.emit("playerRole", "white");
  } else if (!players.black) {
    players.black = socket.id;
    socket.emit("playerRole", "black");
  } else {
    socket.emit("playerRole", "spectator");
  }

  if (boardstate) socket.emit("boardstate", boardstate);

  socket.on("move", (move) => {
    socket.broadcast.emit("move", move);
  });

  socket.on("disconnect", () => {
    if (socket.id === players.white) players.white = null;
    else if (socket.id === players.black) players.black = null;
  });
});

server.listen(3000, () =>
  console.log("✅ Server running on http://localhost:3000")
);
