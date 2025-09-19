import React, { useMemo, useState } from 'react';
import Board from './Board';
import Scoreboard from './Scoreboard';
import {
  createInitialBoard,
  getLegalMovesForSquare,
  makeMove,
  isCheck,
  isCheckmate,
  isStalemate,
  toSAN,
} from '../utils/chessLogic';
import '../App.css';

export default function Game() {
  const [board, setBoard] = useState(createInitialBoard());
  const [turn, setTurn] = useState('w');
  const [selected, setSelected] = useState(null); // {row,col}
  const [validMoves, setValidMoves] = useState([]); // [{from:{r,c}, to:{r,c}, flags, piece, capture, promotionChoice?}]
  const [lastMove, setLastMove] = useState(null);
  const [history, setHistory] = useState([]); // SAN strings
  const [stack, setStack] = useState([]); // for undo: [{board, turn, lastMove}]

  const status = useMemo(() => {
    const check = isCheck(board, turn);
    const mate = isCheckmate(board, turn);
    const stale = !mate && isStalemate(board, turn);
    return {
      turnText: turn === 'w' ? 'White to move' : 'Black to move',
      check,
      checkmate: mate,
      stalemate: stale,
      draw: false,
    };
  }, [board, turn]);

  function onSquareClick(row, col) {
    if (status.checkmate || status.stalemate) return;

    const piece = board[row][col];
    const clickedIsMove = validMoves.find(m => m.to.row === row && m.to.col === col);

    if (selected && clickedIsMove) {
      handleMove(clickedIsMove);
      return;
    }

    if (!piece || piece.color !== turn) {
      // ignore clicking empty or opponent piece unless it's a valid move target
      setSelected(null);
      setValidMoves([]);
      return;
    }

    const moves = getLegalMovesForSquare(board, row, col, turn, lastMove);
    setSelected({ row, col });
    setValidMoves(moves);
  }

  function handleMove(move) {
    const prevState = { board, turn, lastMove };
    const { nextBoard, moveApplied } = makeMove(board, move, lastMove);
    const san = toSAN(board, moveApplied, lastMove);
    setStack(s => [...s, prevState]);
    setBoard(nextBoard);
    setLastMove(moveApplied);
    setHistory(h => [...h, san]);
    setTurn(t => (t === 'w' ? 'b' : 'w'));
    setSelected(null);
    setValidMoves([]);
  }

  function onUndo() {
    if (stack.length === 0) return;
    const prev = stack[stack.length - 1];
    setStack(s => s.slice(0, s.length - 1));
    setBoard(prev.board);
    setTurn(prev.turn);
    setLastMove(prev.lastMove);
    setHistory(h => h.slice(0, h.length - 1));
    setSelected(null);
    setValidMoves([]);
  }

  function onRestart() {
    setBoard(createInitialBoard());
    setTurn('w');
    setSelected(null);
    setValidMoves([]);
    setLastMove(null);
    setHistory([]);
    setStack([]);
  }

  // Promotion Modal State
  const [promotionState, setPromotionState] = useState(null); // { pendingMove }

  // Intercept moves that require promotion
  function onSquareClickWithPromotion(row, col) {
    const clickedIsMove = validMoves.find(m => m.to.row === row && m.to.col === col);
    if (selected && clickedIsMove) {
      // check if promotion
      const piece = board[selected.row][selected.col];
      if (piece && piece.type === 'p' && (row === 0 || row === 7)) {
        // open modal
        setPromotionState({ pendingMove: { ...clickedIsMove, promotion: 'q' } });
        return;
      }
      handleMove(clickedIsMove);
      return;
    }
    onSquareClick(row, col);
  }

  function choosePromotion(type) {
    if (!promotionState) return;
    const move = { ...promotionState.pendingMove, promotion: type };
    handleMove(move);
    setPromotionState(null);
  }

  return (
    <div className="row g-3">
      <div className="col-12 col-lg-7">
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="board-wrapper">
              <Board
                board={board}
                selected={selected}
                validMoves={validMoves}
                lastMove={lastMove}
                onSquareClick={onSquareClickWithPromotion}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="col-12 col-lg-5">
        <Scoreboard
          history={history}
          status={status}
          onUndo={onUndo}
          onRestart={onRestart}
        />
      </div>

      {/* Promotion Modal (Bootstrap-styled, React-controlled) */}
      {promotionState && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Choose Promotion</h5>
                </div>
                <div className="modal-body">
                  <div className="d-flex justify-content-around">
                    {['q','r','b','n'].map(t => (
                      <button key={t} className="btn btn-outline-primary" onClick={() => choosePromotion(t)}>
                        {t === 'q' ? 'Queen' : t === 'r' ? 'Rook' : t === 'b' ? 'Bishop' : 'Knight'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setPromotionState(null)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}
