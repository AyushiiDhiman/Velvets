import React from 'react';
import BookCover from './BookCover';
import Icon from './Icons';
import { useLibrary } from '../context/LibraryContext';
import './BookCard.css';

const BookCard = ({ book, onShowDetails }) => {
  const { likedBookSet, savedBookSet, toggleBookLike, toggleBookSave } = useLibrary();
  const liked = likedBookSet.has(book.id);
  const saved = savedBookSet.has(book.id);

  return (
    <article className="book-card card">
      <button className="book-cover" onClick={() => onShowDetails(book)} aria-label={`Details for ${book.title}`}>
        <BookCover book={book} />
        <span className="book-view">View details</span>
      </button>
      <div className="book-info">
        <h3 className="book-title" title={book.title}>{book.title}</h3>
        <p className="book-author">{book.author}</p>
        {book.rating && <span className="book-rating">★ {book.rating}</span>}
      </div>
      <div className="song-actions">
        <button className={`icon-btn ${liked ? 'on on-like' : ''}`} onClick={() => toggleBookLike(book)}
          aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}><Icon name="heart" filled={liked} /></button>
        <button className={`icon-btn ${saved ? 'on' : ''}`} onClick={() => toggleBookSave(book)}
          aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save'}><Icon name="bookmark" filled={saved} /></button>
      </div>
    </article>
  );
};

export default BookCard;
