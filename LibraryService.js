/**
 * Library Service
 * Main service class with dependency injection
 */
import { LibraryEventEmitter, LIBRARY_EVENTS } from '../patterns/Observer.js';
import { LibraryFactory } from '../patterns/Factory.js';
import { Transaction } from '../models/Transaction.js';
import { DateUtils } from '../utils/DateUtils.js';
import { idGenerator } from '../utils/IDGenerator.js';

export class LibraryService {
  constructor(bookRepository, memberRepository, transactionRepository, eventEmitter = null) {
    // Dependency Injection
    this.bookRepository = bookRepository;
    this.memberRepository = memberRepository;
    this.transactionRepository = transactionRepository;
    this.eventEmitter = eventEmitter || new LibraryEventEmitter();
    
    // Configuration
    this.config = {
      maxBooksPerMember: {
        standard: 3,
        premium: 5,
        student: 2
      },
      loanPeriodDays: 14
    };
  }

  // Book Management
  async addBook(bookData) {
    const book = LibraryFactory.createBook(bookData);
    await this.bookRepository.save(book);
    this.eventEmitter.emit(LIBRARY_EVENTS.BOOK_ADDED, { book });
    return book;
  }

  async getBook(bookId) {
    return await this.bookRepository.findById(bookId);
  }

  async getAllBooks() {
    return await this.bookRepository.findAll();
  }

  async updateBook(bookId, updates) {
    const book = await this.bookRepository.update(bookId, updates);
    return book;
  }

  async removeBook(bookId) {
    const book = await this.bookRepository.delete(bookId);
    this.eventEmitter.emit(LIBRARY_EVENTS.BOOK_REMOVED, { book });
    return book;
  }

  async getAvailableBooks() {
    const booksData = await this.bookRepository.findAll();
    const books = booksData.map(bookData => LibraryFactory.createBook(bookData));
    return books.filter(book => book.isAvailable());
  }

  // Member Management
  async registerMember(memberData) {
    const member = LibraryFactory.createMember(memberData);
    await this.memberRepository.save(member);
    this.eventEmitter.emit(LIBRARY_EVENTS.MEMBER_REGISTERED, { member });
    return member;
  }

  async getMember(memberId) {
    return await this.memberRepository.findById(memberId);
  }

  async getAllMembers() {
    return await this.memberRepository.findAll();
  }

  async updateMember(memberId, updates) {
    return await this.memberRepository.update(memberId, updates);
  }

  async removeMember(memberId) {
    const member = await this.memberRepository.delete(memberId);
    this.eventEmitter.emit(LIBRARY_EVENTS.MEMBER_REMOVED, { member });
    return member;
  }

  // Transaction Management
  async borrowBook(memberId, bookId) {
    // Get member and book
    const memberData = await this.getMember(memberId);
    const bookData = await this.getBook(bookId);

    if (!memberData) {
      throw new Error(`Member ${memberId} not found`);
    }
    if (!bookData) {
      throw new Error(`Book ${bookId} not found`);
    }

    // Re-hydrate member and book with proper class instances
    const member = LibraryFactory.createMember(memberData);
    const book = LibraryFactory.createBook(bookData);

    // Check if book is available
    if (!book.isAvailable()) {
      throw new Error(`Book "${book.title}" is not available`);
    }

    // Check member borrowing limit
    const maxAllowed = this.config.maxBooksPerMember[member.membershipType] || 3;
    if (!member.canBorrow(maxAllowed)) {
      throw new Error(`Member has reached borrowing limit of ${maxAllowed} books`);
    }

    // Create transaction
    const borrowDate = new Date();
    const dueDate = DateUtils.calculateDueDate(borrowDate, this.config.loanPeriodDays);
    
    const transaction = LibraryFactory.createTransaction({
      id: idGenerator.generate('TXN'),
      memberId,
      bookId,
      type: Transaction.TYPES.BORROW,
      date: borrowDate,
      dueDate
    });

    // Update book and member
    book.borrowCopy();
    member.borrowBook(bookId);

    // Save changes (serialize to plain objects)
    await this.bookRepository.update(bookId, book.toJSON());
    await this.memberRepository.update(memberId, member.toJSON());
    await this.transactionRepository.save(transaction);

    // Emit event
    this.eventEmitter.emit(LIBRARY_EVENTS.BOOK_BORROWED, {
      member,
      book,
      transaction
    });

    return transaction;
  }

  async returnBook(memberId, bookId) {
    // Get member and book
    const memberData = await this.getMember(memberId);
    const bookData = await this.getBook(bookId);

    if (!memberData) {
      throw new Error(`Member ${memberId} not found`);
    }
    if (!bookData) {
      throw new Error(`Book ${bookId} not found`);
    }

    // Re-hydrate member and book with proper class instances
    const member = LibraryFactory.createMember(memberData);
    const book = LibraryFactory.createBook(bookData);

    // Check if member has borrowed this book
    if (!member.hasBorrowed(bookId)) {
      throw new Error(`Member has not borrowed book "${book.title}"`);
    }

    // Create return transaction
    const transaction = LibraryFactory.createTransaction({
      id: idGenerator.generate('TXN'),
      memberId,
      bookId,
      type: Transaction.TYPES.RETURN,
      date: new Date()
    });

    // Update book and member
    book.returnCopy();
    const borrowRecord = member.returnBook(bookId);

    // Save changes (serialize to plain objects)
    await this.bookRepository.update(bookId, book.toJSON());
    await this.memberRepository.update(memberId, member.toJSON());
    await this.transactionRepository.save(transaction);

    // Emit event
    this.eventEmitter.emit(LIBRARY_EVENTS.BOOK_RETURNED, {
      member,
      book,
      transaction,
      borrowRecord
    });

    return transaction;
  }

  async getMemberBorrowedBooks(memberId) {
    const member = await this.getMember(memberId);
    if (!member) {
      throw new Error(`Member ${memberId} not found`);
    }

    const borrowedBooks = [];
    for (const borrowed of member.borrowedBooks) {
      const book = await this.getBook(borrowed.bookId);
      if (book) {
        borrowedBooks.push({
          book,
          borrowDate: borrowed.borrowDate
        });
      }
    }

    return borrowedBooks;
  }

  async getOverdueBooks() {
    const transactions = await this.transactionRepository.findAll();
    const overdueTransactions = transactions.filter(txn => txn.isOverdue());
    
    const overdueBooks = [];
    for (const txn of overdueTransactions) {
      const book = await this.getBook(txn.bookId);
      const member = await this.getMember(txn.memberId);
      if (book && member) {
        overdueBooks.push({
          transaction: txn,
          book,
          member,
          overdueDays: DateUtils.getOverdueDays(txn.dueDate)
        });
      }
    }

    return overdueBooks;
  }

  // Event handling
  onEvent(eventName, callback) {
    return this.eventEmitter.on(eventName, callback);
  }

  // Statistics
  async getStatistics() {
    const books = await this.getAllBooks();
    const members = await this.getAllMembers();
    const transactions = await this.transactionRepository.findAll();

    const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
    const availableCopies = books.reduce((sum, book) => sum + book.copiesAvailable, 0);
    const borrowedCopies = totalCopies - availableCopies;

    return {
      totalBooks: books.length,
      totalCopies,
      availableCopies,
      borrowedCopies,
      totalMembers: members.length,
      totalTransactions: transactions.length,
      utilizationRate: totalCopies > 0 ? (borrowedCopies / totalCopies * 100).toFixed(2) : 0
    };
  }
}
