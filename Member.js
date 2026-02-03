/**
 * Member Model
 * Represents a library member
 */
export class Member {
  constructor({ id, name, email, membershipType = 'standard', joinDate = new Date(), borrowedBooks = [] }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.membershipType = membershipType;
    this.joinDate = joinDate;
    this.borrowedBooks = borrowedBooks;
  }

  canBorrow(maxAllowed) {
    return this.borrowedBooks.length < maxAllowed;
  }

  borrowBook(bookId) {
    this.borrowedBooks.push({
      bookId,
      borrowDate: new Date()
    });
  }

  returnBook(bookId) {
    const index = this.borrowedBooks.findIndex(b => b.bookId === bookId);
    if (index === -1) {
      throw new Error(`Book ${bookId} not found in borrowed books`);
    }
    const borrowedBook = this.borrowedBooks.splice(index, 1)[0];
    return borrowedBook;
  }

  hasBorrowed(bookId) {
    return this.borrowedBooks.some(b => b.bookId === bookId);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      membershipType: this.membershipType,
      joinDate: this.joinDate,
      borrowedBooks: this.borrowedBooks
    };
  }
}
