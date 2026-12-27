import React from 'react';
import Modal from './Modal';
import BookCover from './BookCover';
import Icon from './Icons';

const BookDetails = ({ book, onClose }) => (
  <Modal onClose={onClose} wide>
    <div className="book-detail">
      <div className="book-detail-cover"><BookCover book={book} /></div>
      <div>
        <h2 id="modal-title" className="modal-title" style={{ paddingRight: 36 }}>{book.title}</h2>
        <p className="book-author">by {book.author}</p>
        {book.rating && <p className="book-rating" style={{ marginTop: 8 }}>★ {book.rating} / 5</p>}
        <p className="book-desc">{book.description}</p>

        <p className="field-label" style={{ marginTop: 0 }}>Where to read</p>
        <div className="read-links">
          {(book.links || []).map((l, i) => (
            <a key={l.url} className={`btn ${i === 0 ? 'btn-primary' : 'btn-ghost'} sm`} href={l.url} target="_blank" rel="noreferrer">
              {l.label} <Icon name="external" size={14} />
            </a>
          ))}
          {!book.links?.length && <p className="muted">No links available.</p>}
        </div>
      </div>
    </div>
  </Modal>
);

export default BookDetails;
