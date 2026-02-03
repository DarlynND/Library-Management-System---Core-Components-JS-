/**
 * Book Model
 * Represents a book in the library system
 */
export class Book {
  constructor({ id, title, author, isbn, publishYear, genre, copiesAvailable = 1, totalCopies = null }) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.isbn = isbn;
    this.publishYear = publishYear;
    this.genre = genre;
    this.copiesAvailable = copiesAvailable;
    this.totalCopies = totalCopies !== null ? totalCopies : copiesAvailable;
  }

  isAvailable() {
    return this.copiesAvailable > 0;
  }

  borrowCopy() {
    if (!this.isAvailable()) {
      throw new Error(`No copies of "${this.title}" available`);
    }
    this.copiesAvailable--;
  }

  returnCopy() {
    if (this.copiesAvailable >= this.totalCopies) {
      throw new Error(`All copies of "${this.title}" are already returned`);
    }
    this.copiesAvailable++;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      isbn: this.isbn,
      publishYear: this.publishYear,
      genre: this.genre,
      copiesAvailable: this.copiesAvailable,
      totalCopies: this.totalCopies
    };
  }
}
