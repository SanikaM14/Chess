import React from 'react';

export default function Scoreboard({ history, status, onUndo, onRestart }) {
  // history as array of SAN strings, pair them by moves
  const rows = [];
  for (let i = 0; i < history.length; i += 2) {
    rows.push({
      move: Math.floor(i / 2) + 1,
      white: history[i] || '',
      black: history[i + 1] || ''
    });
  }

  return (
    <div className="card shadow-sm h-100">
      <div className="card-header d-flex justify-content-between align-items-center">
        <strong>Game Status</strong>
        <div>
          <button className="btn btn-sm btn-outline-secondary me-2" onClick={onUndo} disabled={history.length === 0}>Undo</button>
          <button className="btn btn-sm btn-outline-danger" onClick={onRestart}>Restart</button>
        </div>
      </div>
      <div className="card-body p-0">
        <div className="p-3 border-bottom">
          <span className="badge text-bg-primary me-2">{status.turnText}</span>
          {status.checkmate && <span className="badge text-bg-danger me-2">Checkmate</span>}
          {status.stalemate && <span className="badge text-bg-warning text-dark me-2">Stalemate</span>}
          {status.draw && <span className="badge text-bg-secondary me-2">Draw</span>}
          {status.check && !status.checkmate && <span className="badge text-bg-danger">Check</span>}
          {status.timeOver && <span className="badge text-bg-danger ms-2">Time over: {status.timeOver === 'w' ? 'White' : 'Black'}</span>}
        </div>
        <div className="p-3 moves-table">
          <table className="table table-sm mb-0">
            <thead>
              <tr>
                <th style={{width:'3rem'}}>#</th>
                <th>White</th>
                <th>Black</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.move}>
                  <td>{r.move}</td>
                  <td>{r.white}</td>
                  <td>{r.black}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
