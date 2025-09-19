import React from 'react';
import Square from './Square';

export default function Board({ board, selected, validMoves, lastMove, onSquareClick }) {
  return (
    <div className="board">
      {board.map((rowArr, row) => (
        <div className="board-row" key={row}>
          {rowArr.map((piece, col) => {
            const isDark = (row + col) % 2 === 1;
            const isSelected = selected && selected.row === row && selected.col === col;
            const isValidMove = validMoves?.some(m => m.to.row === row && m.to.col === col);
            const isLastMove = lastMove && (
              (lastMove.from.row === row && lastMove.from.col === col) ||
              (lastMove.to.row === row && lastMove.to.col === col)
            );
            return (
              <Square
                key={`${row}-${col}`}
                row={row}
                col={col}
                piece={piece}
                isDark={isDark}
                isSelected={isSelected}
                isValidMove={isValidMove}
                isLastMove={isLastMove}
                onClick={onSquareClick}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
