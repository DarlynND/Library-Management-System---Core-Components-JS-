# Library Management System - Core Components

A modular and extensible Library Management System built with JavaScript ES modules, demonstrating best practices in software design patterns, modularity, and dependency injection.

## 🏗️ Architecture Overview

This system is built with a clear separation of concerns and follows SOLID principles:

```
library-management-system/
├── models/              # Data models
│   ├── Book.js
│   ├── Member.js
│   └── Transaction.js
├── patterns/            # Design pattern implementations
│   ├── Factory.js       # Factory Pattern
│   ├── Observer.js      # Observer Pattern
│   └── Strategy.js      # Strategy Pattern
├── repositories/        # Data access layer
│   └── Repository.js    # Repository Pattern
├── services/            # Business logic
│   ├── LibraryService.js
│   └── SearchService.js
├── utils/              # Utility modules
│   ├── DateUtils.js
│   ├── IDGenerator.js
│   └── ValidationUtils.js
├── example.js          # Usage examples
└── package.json        # ES modules configuration
```

## 🎯 Design Patterns Implemented

### 1. Factory Pattern (`patterns/Factory.js`)
Creates and validates library entities (Books, Members, Transactions) with proper validation.

```javascript
import { LibraryFactory } from './patterns/Factory.js';

const book = LibraryFactory.createBook({
  id: 'BOOK-001',
  title: 'Clean Code',
  author: 'Robert C. Martin',
  isbn: '978-0132350884'
});
```

**Benefits:**
- Centralized object creation logic
- Built-in validation
- Consistent entity initialization

### 2. Observer Pattern (`patterns/Observer.js`)
Event-driven architecture for responding to library activities.

```javascript
import { LibraryEventEmitter, LIBRARY_EVENTS } from './patterns/Observer.js';

const eventEmitter = new LibraryEventEmitter();

eventEmitter.on(LIBRARY_EVENTS.BOOK_BORROWED, (data) => {
  console.log(`${data.member.name} borrowed "${data.book.title}"`);
});
```

**Benefits:**
- Loose coupling between components
- Easy to add new event handlers
- Supports multiple subscribers

### 3. Strategy Pattern (`patterns/Strategy.js`)
Flexible search strategies for finding books.

```javascript
import { SearchService } from './services/SearchService.js';

const searchService = new SearchService(bookRepository);

// Different search strategies
const titleResults = await searchService.searchByTitle('Clean Code');
const authorResults = await searchService.searchByAuthor('Martin');
const genreResults = await searchService.searchByGenre('Programming');

// Advanced search with multiple criteria
const advancedResults = await searchService.advancedSearch({
  genre: 'Programming',
  publishYear: 2008,
  availableOnly: true
});
```

**Benefits:**
- Easily swap search algorithms
- Clean separation of search logic
- Extensible for new search types

### 4. Repository Pattern (`repositories/Repository.js`)
Abstract data access layer with in-memory implementation.

```javascript
import { InMemoryRepository } from './repositories/Repository.js';

const bookRepository = new InMemoryRepository();

// Standard CRUD operations
await bookRepository.save(book);
const book = await bookRepository.findById('BOOK-001');
const allBooks = await bookRepository.findAll();
await bookRepository.update('BOOK-001', { copiesAvailable: 5 });
await bookRepository.delete('BOOK-001');
```

**Benefits:**
- Easy to swap storage implementations (in-memory, database, etc.)
- Testable with mock repositories
- Consistent data access interface

### 5. Dependency Injection
Services receive dependencies through constructor injection.

```javascript
import { LibraryService } from './services/LibraryService.js';

const libraryService = new LibraryService(
  bookRepository,
  memberRepository,
  transactionRepository,
  eventEmitter
);
```

**Benefits:**
- Easier testing with mock dependencies
- Loose coupling
- Better modularity

## 🚀 Getting Started

### Prerequisites
- Node.js >= 14.0.0

### Installation

```bash
# Clone or download the project
cd library-management-system

# Install dependencies (if any added in future)
npm install
```

### Running the Example

```bash
npm start
```

This will run the comprehensive example demonstrating all features.

## 📚 Core Components

### Models

#### Book
Represents a book with inventory tracking:
- Properties: id, title, author, isbn, publishYear, genre, copiesAvailable
- Methods: `isAvailable()`, `borrowCopy()`, `returnCopy()`

#### Member
Represents a library member:
- Properties: id, name, email, membershipType, borrowedBooks
- Methods: `canBorrow()`, `borrowBook()`, `returnBook()`, `hasBorrowed()`

#### Transaction
Records borrowing and returning activities:
- Properties: id, memberId, bookId, type, date, dueDate
- Methods: `isOverdue()`

### Services

#### LibraryService
Main business logic service:
- **Book Management**: `addBook()`, `getBook()`, `updateBook()`, `removeBook()`
- **Member Management**: `registerMember()`, `getMember()`, `updateMember()`, `removeMember()`
- **Transactions**: `borrowBook()`, `returnBook()`, `getMemberBorrowedBooks()`
- **Analytics**: `getStatistics()`, `getOverdueBooks()`

#### SearchService
Search functionality with multiple strategies:
- `searchByTitle(title)`
- `searchByAuthor(author)`
- `searchByISBN(isbn)`
- `searchByGenre(genre)`
- `advancedSearch(criteria)`

### Utilities

#### IDGenerator
Generates unique IDs for entities:
```javascript
import { idGenerator } from './utils/IDGenerator.js';

const bookId = idGenerator.generate('BOOK');    // BOOK-000001
const memberId = idGenerator.generate('MEM');   // MEM-000001
const uuid = idGenerator.generateUUID();        // UUID v4
```

#### DateUtils
Date manipulation utilities:
```javascript
import { DateUtils } from './utils/DateUtils.js';

const dueDate = DateUtils.calculateDueDate(new Date(), 14);
const isLate = DateUtils.isOverdue(dueDate);
const days = DateUtils.daysBetween(date1, date2);
```

#### ValidationUtils
Validation helpers:
```javascript
import { ValidationUtils } from './utils/ValidationUtils.js';

const isValid = ValidationUtils.isValidEmail('user@example.com');
const isValidISBN = ValidationUtils.isValidISBN('978-0132350884');
```

## 💡 Usage Examples

### Basic Operations

```javascript
// Initialize repositories
const bookRepo = new InMemoryRepository();
const memberRepo = new InMemoryRepository();
const transactionRepo = new InMemoryRepository();

// Create service with dependency injection
const library = new LibraryService(bookRepo, memberRepo, transactionRepo);

// Add a book
const book = await library.addBook({
  id: idGenerator.generate('BOOK'),
  title: 'Clean Code',
  author: 'Robert C. Martin',
  isbn: '978-0132350884',
  publishYear: 2008,
  genre: 'Programming',
  copiesAvailable: 3
});

// Register a member
const member = await library.registerMember({
  id: idGenerator.generate('MEM'),
  name: 'Alice Johnson',
  email: 'alice@example.com',
  membershipType: 'premium'
});

// Borrow a book
await library.borrowBook(member.id, book.id);

// Return a book
await library.returnBook(member.id, book.id);
```

### Event Handling

```javascript
// Subscribe to events
library.onEvent(LIBRARY_EVENTS.BOOK_BORROWED, (data) => {
  const { member, book, transaction } = data;
  console.log(`${member.name} borrowed "${book.title}"`);
  // Send email notification
  // Update dashboard
  // Log activity
});

library.onEvent(LIBRARY_EVENTS.BOOK_OVERDUE, (data) => {
  console.log(`Overdue: "${data.book.title}" by ${data.member.name}`);
  // Send reminder email
});
```

### Advanced Search

```javascript
const searchService = new SearchService(bookRepository);

// Find all programming books that are available
const results = await searchService.advancedSearch({
  genre: 'Programming',
  availableOnly: true
});

// Custom search strategy
class PublishYearStrategy extends SearchStrategy {
  search(books, year) {
    return books.filter(book => book.publishYear === year);
  }
}

const recentBooks = await searchService.searchWithCustomStrategy(
  new PublishYearStrategy(),
  2020
);
```

## 🧪 Testing Strategy

The modular design makes testing straightforward:

```javascript
// Mock repositories for testing
class MockBookRepository extends Repository {
  constructor() {
    super();
    this.books = new Map();
  }
  
  async save(book) {
    this.books.set(book.id, book);
    return book;
  }
  
  // ... other methods
}

// Test with mocked dependencies
const mockBookRepo = new MockBookRepository();
const mockMemberRepo = new MockMemberRepository();
const mockTransactionRepo = new MockTransactionRepository();

const library = new LibraryService(
  mockBookRepo,
  mockMemberRepo,
  mockTransactionRepo
);
```

## 🔧 Extensibility

### Adding a New Search Strategy

```javascript
// Create new strategy
export class PriceRangeSearchStrategy extends SearchStrategy {
  search(books, { minPrice, maxPrice }) {
    return books.filter(book => 
      book.price >= minPrice && book.price <= maxPrice
    );
  }
}

// Use it
const searchService = new SearchService(bookRepository);
const affordableBooks = await searchService.searchWithCustomStrategy(
  new PriceRangeSearchStrategy(),
  { minPrice: 10, maxPrice: 50 }
);
```

### Adding Database Support

```javascript
// Implement repository for your database
export class MongoDBRepository extends Repository {
  constructor(collection) {
    super();
    this.collection = collection;
  }
  
  async findById(id) {
    return await this.collection.findOne({ id });
  }
  
  async save(entity) {
    await this.collection.insertOne(entity);
    return entity;
  }
  
  // ... other methods
}

// Use it
const bookRepo = new MongoDBRepository(db.collection('books'));
const library = new LibraryService(bookRepo, memberRepo, transactionRepo);
```

## 📋 Configuration

The library service has configurable settings:

```javascript
libraryService.config = {
  maxBooksPerMember: {
    standard: 3,
    premium: 5,
    student: 2
  },
  loanPeriodDays: 14
};
```

## 🎓 Key Concepts Demonstrated

1. **ES Modules**: Clean import/export syntax
2. **Separation of Concerns**: Clear boundaries between layers
3. **SOLID Principles**: Single responsibility, dependency inversion
4. **Design Patterns**: Factory, Observer, Strategy, Repository
5. **Dependency Injection**: Constructor-based injection
6. **Interface Abstraction**: Abstract base classes (Repository, SearchStrategy)
7. **Event-Driven Architecture**: Observer pattern for notifications
8. **Error Handling**: Proper validation and error messages
9. **Modularity**: Reusable, testable components
10. **Scalability**: Easy to extend and modify

## 📝 License

MIT

## 🤝 Contributing

This is a demonstration project showing best practices in JavaScript architecture. Feel free to use it as a reference for your own projects!
