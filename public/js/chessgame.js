const socket = io();
const chess = new Chess();
const boardelement = document.querySelector('.chessboard');

let draggedpiece = null;
let sourceSquare = null;
let playerRole = null;

const getpieceunicode = (piece) => {
  const symbols = {
    p: '♙', r: '♖', n: '♘', b: '♗', q: '♕', k: '♔',
    P: '♟', R: '♜', N: '♞', B: '♝', Q: '♛', K: '♚'
  };
  return piece.color === 'w' ? symbols[piece.type] : symbols[piece.type.toUpperCase()];
};

const renderboard = () => {
  const board = chess.board();
  boardelement.innerHTML = '';
  const renderedBoard = playerRole === 'black' ? [...board].reverse().map(row => [...row].reverse()) : board;

  
  let checkmatedSquare = null;
  if (chess.in_checkmate()) {
    const kingColor = chess.turn(); 
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece && piece.type === 'k' && piece.color === kingColor) {
          checkmatedSquare = playerRole === 'black'
            ? String.fromCharCode(97 + (7 - j)) + (i + 1)
            : String.fromCharCode(97 + j) + (8 - i);
        }
      }
    }
  }

  renderedBoard.forEach((row, rowindex) => {
    row.forEach((square, squareindex) => {
      const squareElement = document.createElement('div');
      squareElement.classList.add('square');
      squareElement.classList.add((rowindex + squareindex) % 2 === 0 ? 'light' : 'dark');

      const squareName = playerRole === 'black'
        ? String.fromCharCode(97 + (7 - squareindex)) + (rowindex + 1)
        : String.fromCharCode(97 + squareindex) + (8 - rowindex);

      squareElement.dataset.square = squareName;

      if (checkmatedSquare === squareName) {
        squareElement.classList.add('checkmated');
        setTimeout(() => {
          squareElement.classList.remove('checkmated');
        }, 2000);
      }

      if (square) {
        const pieceElement = document.createElement('div');
        pieceElement.classList.add('piece');
        pieceElement.textContent = getpieceunicode(square);
        pieceElement.classList.add(square.color === 'w' ? 'white-piece' : 'black-piece');
        pieceElement.setAttribute('draggable', true);
        pieceElement.addEventListener('dragstart', (e) => {
          if ((playerRole === 'white' && square.color === 'w') || (playerRole === 'black' && square.color === 'b')) {
            draggedpiece = e.target;
            sourceSquare = squareName;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', '');
          } else e.preventDefault();
        });
        pieceElement.addEventListener('dragend', () => { draggedpiece = null; sourceSquare = null; });
        squareElement.appendChild(pieceElement);
      }

      squareElement.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; });
      squareElement.addEventListener('drop', (e) => { e.preventDefault(); if (!sourceSquare) return; handlemove(sourceSquare, e.currentTarget.dataset.square); });

      boardelement.appendChild(squareElement);
    });
  });
};

const handlemove = (source, target) => {
  const move = { from: source, to: target, promotion: 'q' };
  if (chess.move(move)) { renderboard(); socket.emit('move', move); }
};

socket.on('move', (move) => { chess.move(move); renderboard(); });
socket.on('boardstate', (fen) => { chess.load(fen); renderboard(); });
socket.on('playerRole', (role) => { playerRole = role; renderboard(); });

renderboard();
