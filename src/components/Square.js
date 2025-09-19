import React from 'react';

const pieceToUnicode = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
};

export default function Square({ row, col, piece, isDark, isSelected, isValidMove, isLastMove, onClick }) {
  const classes = [
    'square',
    isDark ? 'dark' : 'light',
    isSelected ? 'selected' : '',
    isValidMove ? 'valid' : '',
    isLastMove ? 'last-move' : ''
  ].join(' ');

  let content = null;
  if (piece) {
    content = (
      <span className={`piece ${piece.color === 'w' ? 'white' : 'black'}`}>
        {pieceToUnicode[piece.color][piece.type]}
      </span>
    );
  } else if (isValidMove) {
    content = <span className="dot" />;
  }

  return (
    <div className={classes} onClick={() => onClick(row, col)} role="button" aria-label={`square ${row},${col}`}>
      {content}
    </div>
  );
}
