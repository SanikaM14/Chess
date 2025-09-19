// Chess rules engine for React Chess
// Board is 8x8 array [row][col], row 0 is top (Black back rank), row 7 is bottom (White back rank)
// Each piece: { type: 'kqrbnp', color: 'w'|'b', hasMoved?: boolean }

export function createInitialBoard() {
  const emptyRow = () => Array(8).fill(null);
  const board = Array.from({ length: 8 }, emptyRow);

  const back = (color) => [
    { type: 'r', color },
    { type: 'n', color },
    { type: 'b', color },
    { type: 'q', color },
    { type: 'k', color },
    { type: 'b', color },
    { type: 'n', color },
    { type: 'r', color },
  ];

  board[0] = back('b');
  board[1] = Array(8).fill({ type: 'p', color: 'b' });
  board[6] = Array(8).fill({ type: 'p', color: 'w' });
  board[7] = back('w');

  // clone to ensure unique objects
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]) board[r][c] = { ...board[r][c], hasMoved: false };
    }
  }
  return board;
}

export function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

function cloneBoard(board) {
  return board.map(row => row.map(p => (p ? { ...p } : null)));
}

function isEmpty(board, r, c) { return inBounds(r, c) && !board[r][c]; }
function isEnemy(board, r, c, color) {
  return inBounds(r, c) && board[r][c] && board[r][c].color !== color;
}

function findKing(board, color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.type === 'k' && p.color === color) return { r, c };
    }
  }
  return null;
}

function squaresAttackedBy(board, attackerColor) {
  const attacks = new Set();
  const add = (r, c) => { if (inBounds(r, c)) attacks.add(r + "," + c); };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== attackerColor) continue;
      switch (p.type) {
        case 'p': {
          const dir = attackerColor === 'w' ? -1 : 1;
          add(r + dir, c - 1);
          add(r + dir, c + 1);
          break;
        }
        case 'n': {
          const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
          for (const [dr, dc] of jumps) add(r + dr, c + dc);
          break;
        }
        case 'b': {
          for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
            let rr = r + dr, cc = c + dc;
            while (inBounds(rr, cc)) {
              add(rr, cc);
              if (board[rr][cc]) break;
              rr += dr; cc += dc;
            }
          }
          break;
        }
        case 'r': {
          for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            let rr = r + dr, cc = c + dc;
            while (inBounds(rr, cc)) {
              add(rr, cc);
              if (board[rr][cc]) break;
              rr += dr; cc += dc;
            }
          }
          break;
        }
        case 'q': {
          for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]) {
            let rr = r + dr, cc = c + dc;
            while (inBounds(rr, cc)) {
              add(rr, cc);
              if (board[rr][cc]) break;
              rr += dr; cc += dc;
            }
          }
          break;
        }
        case 'k': {
          for (const dr of [-1,0,1]) for (const dc of [-1,0,1]) {
            if (dr === 0 && dc === 0) continue;
            add(r + dr, c + dc);
          }
          break;
        }
        default: break;
      }
    }
  }
  return attacks;
}

export function isCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  const enemy = color === 'w' ? 'b' : 'w';
  const attacks = squaresAttackedBy(board, enemy);
  return attacks.has(king.r + "," + king.c);
}

function pathClear(board, r, c, rr, cc) {
  const dr = Math.sign(rr - r), dc = Math.sign(cc - c);
  let i = r + dr, j = c + dc;
  while (i !== rr || j !== cc) {
    if (board[i][j]) return false;
    i += dr; j += dc;
  }
  return true;
}

function genPseudoLegal(board, r, c, color, lastMove) {
  const p = board[r][c];
  if (!p || p.color !== color) return [];
  const moves = [];
  const push = (toR, toC, flags={}) => {
    if (!inBounds(toR, toC)) return;
    moves.push({ from: { row: r, col: c }, to: { row: toR, col: toC }, piece: p, ...flags });
  };

  switch (p.type) {
    case 'p': {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      // forward
      if (isEmpty(board, r + dir, c)) {
        push(r + dir, c, {});
        if (r === startRow && isEmpty(board, r + 2*dir, c)) {
          push(r + 2*dir, c, { pawnTwoStep: true });
        }
      }
      // captures
      for (const dc of [-1, 1]) {
        const tr = r + dir, tc = c + dc;
        if (isEnemy(board, tr, tc, color)) push(tr, tc, { capture: board[tr][tc] });
      }
      // en passant
      if (lastMove && lastMove.pawnTwoStep && lastMove.piece.type === 'p' && lastMove.to.row === r && Math.abs(lastMove.to.col - c) === 1) {
        const tc = lastMove.to.col;
        const tr = r + dir;
        if (inBounds(tr, tc) && isEmpty(board, tr, tc)) {
          push(tr, tc, { enPassant: true, capture: { ...board[r][tc] } });
        }
      }
      break;
    }
    case 'n': {
      const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of jumps) {
        const tr = r + dr, tc = c + dc;
        if (!inBounds(tr, tc)) continue;
        if (!board[tr][tc] || board[tr][tc].color !== color) push(tr, tc, { capture: board[tr][tc] || null });
      }
      break;
    }
    case 'b': {
      for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
        let rr = r + dr, cc = c + dc;
        while (inBounds(rr, cc) && !board[rr][cc]) { push(rr, cc, {}); rr += dr; cc += dc; }
        if (inBounds(rr, cc) && board[rr][cc].color !== color) push(rr, cc, { capture: board[rr][cc] });
      }
      break;
    }
    case 'r': {
      for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        let rr = r + dr, cc = c + dc;
        while (inBounds(rr, cc) && !board[rr][cc]) { push(rr, cc, {}); rr += dr; cc += dc; }
        if (inBounds(rr, cc) && board[rr][cc].color !== color) push(rr, cc, { capture: board[rr][cc] });
      }
      break;
    }
    case 'q': {
      for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]) {
        let rr = r + dr, cc = c + dc;
        while (inBounds(rr, cc) && !board[rr][cc]) { push(rr, cc, {}); rr += dr; cc += dc; }
        if (inBounds(rr, cc) && board[rr][cc].color !== color) push(rr, cc, { capture: board[rr][cc] });
      }
      break;
    }
    case 'k': {
      for (const dr of [-1,0,1]) for (const dc of [-1,0,1]) {
        if (dr === 0 && dc === 0) continue;
        const tr = r + dr, tc = c + dc;
        if (!inBounds(tr, tc)) continue;
        if (!board[tr][tc] || board[tr][tc].color !== color) push(tr, tc, { capture: board[tr][tc] || null });
      }
      // castling
      if (!p.hasMoved && !isCheck(board, color)) {
        // king side
        if (board[r][7] && board[r][7].type === 'r' && board[r][7].color === color && !board[r][7].hasMoved) {
          if (pathClear(board, r, 4, r, 7) && !squareAttacked(board, r, 5, color) && !squareAttacked(board, r, 6, color)) {
            push(r, 6, { castling: 'king' });
          }
        }
        // queen side
        if (board[r][0] && board[r][0].type === 'r' && board[r][0].color === color && !board[r][0].hasMoved) {
          if (pathClear(board, r, 1, r, 4) && !board[r][1] && !squareAttacked(board, r, 3, color) && !squareAttacked(board, r, 2, color)) {
            push(r, 2, { castling: 'queen' });
          }
        }
      }
      break;
    }
    default: break;
  }

  return moves;
}

function squareAttacked(board, r, c, defenderColor) {
  const enemy = defenderColor === 'w' ? 'b' : 'w';
  const attacks = squaresAttackedBy(board, enemy);
  return attacks.has(r + "," + c);
}

export function getLegalMovesForSquare(board, r, c, color, lastMove) {
  const pseudo = genPseudoLegal(board, r, c, color, lastMove);
  const legal = [];
  for (const m of pseudo) {
    const { nextBoard } = makeMove(board, m, lastMove, true);
    if (!isCheck(nextBoard, color)) legal.push(m);
  }
  return legal;
}

export function makeMove(board, move, lastMove, dryRun = false) {
  const next = cloneBoard(board);
  const { from, to, piece } = move;
  const moving = { ...piece, hasMoved: true };

  // Handle en passant capture
  if (move.enPassant) {
    next[from.row][from.col] = null;
    next[to.row][to.col] = moving;
    const dir = piece.color === 'w' ? 1 : -1; // captured pawn is behind target square
    next[to.row + dir][to.col] = null;
  } else if (move.castling) {
    // Move king
    next[from.row][from.col] = null;
    next[to.row][to.col] = moving;
    if (move.castling === 'king') {
      // rook from h to f
      const rFrom = { r: from.row, c: 7 }, rTo = { r: from.row, c: 5 };
      next[rTo.r][rTo.c] = { ...next[rFrom.r][rFrom.c], hasMoved: true };
      next[rFrom.r][rFrom.c] = null;
    } else {
      // rook from a to d
      const rFrom = { r: from.row, c: 0 }, rTo = { r: from.row, c: 3 };
      next[rTo.r][rTo.c] = { ...next[rFrom.r][rFrom.c], hasMoved: true };
      next[rFrom.r][rFrom.c] = null;
    }
  } else {
    // Normal or capture or promotion
    next[from.row][from.col] = null;
    next[to.row][to.col] = moving;
  }

  // Promotion handling: if a pawn reaches last rank
  if (moving.type === 'p') {
    const lastRank = moving.color === 'w' ? 0 : 7;
    if (to.row === lastRank) {
      const promoType = move.promotion || 'q';
      next[to.row][to.col] = { type: promoType, color: moving.color, hasMoved: true };
    }
  }

  const moveApplied = {
    ...move,
    piece: moving,
    capture: move.capture || board[to.row][to.col] || null,
    pawnTwoStep: !!move.pawnTwoStep,
  };

  if (dryRun) return { nextBoard: next, moveApplied };
  return { nextBoard: next, moveApplied };
}

// Game end detection
export function isCheckmate(board, color) {
  if (!isCheck(board, color)) return false;
  // any legal move?
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      if (getLegalMovesForSquare(board, r, c, color, null).length) return false;
    }
  }
  return true;
}

export function isStalemate(board, color) {
  if (isCheck(board, color)) return false;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      if (getLegalMovesForSquare(board, r, c, color, null).length) return false;
    }
  }
  return true;
}

// Algebraic helpers
function fileChar(col) { return String.fromCharCode('a'.charCodeAt(0) + col); }
function rankChar(row) { return String(8 - row); }

function equalPos(a, b) { return a.row === b.row && a.col === b.col; }

export function toSAN(board, move, lastMove) {
  const { from, to, piece, capture, castling, promotion } = move;
  // Castling
  if (castling === 'king') return 'O-O';
  if (castling === 'queen') return 'O-O-O';

  const enemyColor = piece.color === 'w' ? 'b' : 'w';

  // Determine piece letter
  const pieceLetter = piece.type === 'p' ? '' : piece.type.toUpperCase();

  // Disambiguation: if another same piece can also move to 'to'
  let disamb = '';
  if (piece.type !== 'p') {
    const samePieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r === from.row && c === from.col) continue;
        const p = board[r][c];
        if (p && p.type === piece.type && p.color === piece.color) {
          const options = getLegalMovesForSquare(board, r, c, piece.color, lastMove);
          if (options.some(m => equalPos(m.to, to))) {
            samePieces.push({ r, c });
          }
        }
      }
    }
    if (samePieces.length) {
      const sameFile = samePieces.some(sp => sp.c === from.col);
      const sameRank = samePieces.some(sp => sp.r === from.row);
      if (!sameFile) disamb = fileChar(from.col);
      else if (!sameRank) disamb = rankChar(from.row);
      else disamb = fileChar(from.col) + rankChar(from.row);
    }
  }

  // Capture sign and pawn file for capture
  const captureSign = capture ? 'x' : '';
  const dest = fileChar(to.col) + rankChar(to.row);
  const pawnFileIfCapture = piece.type === 'p' && capture ? fileChar(from.col) : '';

  // Promotion
  const promo = promotion ? '=' + promotion.toUpperCase() : '';

  // Determine if gives check or mate
  // Apply move to test
  const { nextBoard } = makeMove(board, move, lastMove, true);
  const givesCheck = isCheck(nextBoard, enemyColor);
  const givesMate = isCheckmate(nextBoard, enemyColor);
  const suffix = givesMate ? '#' : givesCheck ? '+' : '';

  return pieceLetter
    + (piece.type === 'p' ? pawnFileIfCapture : disamb)
    + captureSign
    + dest
    + promo
    + suffix;
}
