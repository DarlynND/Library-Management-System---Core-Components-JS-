/**
 * Factory Pattern
 * Creates instances of library entities with proper validation
 */
import { Book } from '../models/Book.js';
import { Member } from '../models/Member.js';
import { Transaction } from '../models/Transaction.js';

export class LibraryFactory {
  static createBook(bookData) {
    this.validateBookData(bookData);
    return new Book(bookData);
  }

  static createMember(memberData) {
    this.validateMemberData(memberData);
    return new Member(memberData);
  }

  static createTransaction(transactionData) {
    this.validateTransactionData(transactionData);
    return new Transaction(transactionData);
  }

  static validateBookData(data) {
    const required = ['id', 'title', 'author', 'isbn'];
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    if (data.copiesAvailable < 0) {
      throw new Error('Copies available cannot be negative');
    }
  }

  static validateMemberData(data) {
    const required = ['id', 'name', 'email'];
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    if (!this.isValidEmail(data.email)) {
      throw new Error('Invalid email format');
    }
  }

  static validateTransactionData(data) {
    const required = ['id', 'memberId', 'bookId', 'type'];
    for (const field of required) {
      if (!data[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
    if (!Object.values(Transaction.TYPES).includes(data.type)) {
      throw new Error('Invalid transaction type');
    }
  }

  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
