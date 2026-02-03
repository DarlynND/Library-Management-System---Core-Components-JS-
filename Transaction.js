/**
 * Transaction Model
 * Represents a borrowing/returning transaction
 */
export class Transaction {
  static TYPES = {
    BORROW: 'BORROW',
    RETURN: 'RETURN'
  };

  constructor({ id, memberId, bookId, type, date = new Date(), dueDate = null }) {
    this.id = id;
    this.memberId = memberId;
    this.bookId = bookId;
    this.type = type;
    this.date = date;
    this.dueDate = dueDate;
  }

  isOverdue() {
    if (!this.dueDate || this.type !== Transaction.TYPES.BORROW) {
      return false;
    }
    return new Date() > this.dueDate;
  }

  toJSON() {
    return {
      id: this.id,
      memberId: this.memberId,
      bookId: this.bookId,
      type: this.type,
      date: this.date,
      dueDate: this.dueDate
    };
  }
}
