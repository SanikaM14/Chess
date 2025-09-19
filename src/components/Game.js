import React, { useEffect, useMemo, useRef, useState } from 'react';
import Board from './Board';
import Scoreboard from './Scoreboard';
import ChessClock from './ChessClock';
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

  // Clock state
  const [initialMinutes, setInitialMinutes] = useState(10); // adjustable 3..180
  const [whiteMs, setWhiteMs] = useState(initialMinutes * 60_000);
  const [blackMs, setBlackMs] = useState(initialMinutes * 60_000);
  const [running, setRunning] = useState(false);
  const [timeOver, setTimeOver] = useState(null); // 'w' | 'b' | null
  const tickRef = useRef(null);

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
      timeOver,
    };
  }, [board, turn, timeOver]);

  function onSquareClick(row, col) {
    if (status.checkmate || status.stalemate || timeOver) return;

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
    // reset clocks
    setRunning(false);
    setTimeOver(null);
    setWhiteMs(initialMinutes * 60_000);
    setBlackMs(initialMinutes * 60_000);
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

  // Keep clock durations in sync if user adjusts before starting
  useEffect(() => {
    if (history.length === 0 && !running) {
      const clamped = Math.max(3, Math.min(180, Number(initialMinutes) || 10));
      setWhiteMs(clamped * 60_000);
      setBlackMs(clamped * 60_000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMinutes]);

  // Timer ticking effect
  useEffect(() => {
    if (!running || status.checkmate || status.stalemate || timeOver) return;
    let last = performance.now();
    tickRef.current = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      if (turn === 'w') {
        setWhiteMs(prev => {
          const next = Math.max(0, prev - delta);
          if (next === 0) {
            setTimeOver('w');
            setRunning(false);
          }
          return next;
        });
      } else {
        setBlackMs(prev => {
          const next = Math.max(0, prev - delta);
          if (next === 0) {
            setTimeOver('b');
            setRunning(false);
          }
          return next;
        });
      }
    }, 200);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [running, turn, status.checkmate, status.stalemate, timeOver]);

  function toggleRun() {
    if (status.checkmate || status.stalemate || timeOver) return;
    setRunning(r => !r);
  }

  function resetClocks() {
    setRunning(false);
    setTimeOver(null);
    setWhiteMs(initialMinutes * 60_000);
    setBlackMs(initialMinutes * 60_000);
    setTurn('w');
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
        {/* Clocks */}
        <div className="card shadow-sm mb-3">
          <div className="card-header d-flex align-items-center justify-content-between">
            <strong>Clocks</strong>
            {timeOver && (
              <span className="badge text-bg-danger">Time over: {timeOver === 'w' ? 'White' : 'Black'}</span>
            )}
          </div>
          <div className="card-body d-grid gap-2">
            <ChessClock label="White" timeMs={whiteMs} active={running && turn === 'w'} color="light" />
            <ChessClock label="Black" timeMs={blackMs} active={running && turn === 'b'} color="dark" />
            <div className="d-flex align-items-center gap-2 mt-2">
              <label htmlFor="minutes" className="form-label mb-0 me-2">Minutes</label>
              <input
                id="minutes"
                type="number"
                className="form-control"
                style={{ maxWidth: 120 }}
                min={3}
                max={180}
                step={1}
                value={initialMinutes}
                onChange={e => setInitialMinutes(() => {
                  const n = Number(e.target.value);
                  if (Number.isNaN(n)) return 10;
                  return Math.max(3, Math.min(180, Math.floor(n)));
                })}
                disabled={running || history.length > 0}
              />
              <button className={`btn ${running ? 'btn-warning' : 'btn-primary'}`} onClick={toggleRun} disabled={status.checkmate || status.stalemate || !!timeOver}>
                {running ? 'Pause' : 'Start'}
              </button>
              <button className="btn btn-outline-secondary" onClick={resetClocks}>Reset Clocks</button>
            </div>
          </div>
        </div>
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
