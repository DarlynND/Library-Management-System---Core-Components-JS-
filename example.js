/**
 * Example Usage
 * Demonstrates the Library Management System with all components
 */
import { LibraryService } from './services/LibraryService.js';
import { SearchService } from './services/SearchService.js';
import { InMemoryRepository } from './repositories/Repository.js';
import { LibraryEventEmitter, LIBRARY_EVENTS } from './patterns/Observer.js';
import { idGenerator } from './utils/IDGenerator.js';

async function runExample() {
  console.log('=== Library Management System Demo ===\n');

  // Initialize repositories (Dependency Injection)
  const bookRepository = new InMemoryRepository();
  const memberRepository = new InMemoryRepository();
  const transactionRepository = new InMemoryRepository();
  const eventEmitter = new LibraryEventEmitter();

  // Initialize services
  const libraryService = new LibraryService(
    bookRepository,
    memberRepository,
    transactionRepository,
    eventEmitter
  );

  const searchService = new SearchService(bookRepository);

  // Set up event listeners (Observer Pattern)
  console.log('1. Setting up event listeners...');
  libraryService.onEvent(LIBRARY_EVENTS.BOOK_BORROWED, (data) => {
    console.log(`   📚 Book borrowed: "${data.book.title}" by ${data.member.name}`);
  });

  libraryService.onEvent(LIBRARY_EVENTS.BOOK_RETURNED, (data) => {
    console.log(`   ✅ Book returned: "${data.book.title}" by ${data.member.name}`);
  });

  libraryService.onEvent(LIBRARY_EVENTS.BOOK_ADDED, (data) => {
    console.log(`   ➕ New book added: "${data.book.title}"`);
  });

  libraryService.onEvent(LIBRARY_EVENTS.MEMBER_REGISTERED, (data) => {
    console.log(`   👤 New member registered: ${data.member.name}`);
  });

  console.log('   Event listeners registered!\n');

  // Add books (Factory Pattern)
  console.log('2. Adding books to the library...');
  const books = await Promise.all([
    libraryService.addBook({
      id: idGenerator.generate('BOOK'),
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      publishYear: 2008,
      genre: 'Programming',
      copiesAvailable: 3
    }),
    libraryService.addBook({
      id: idGenerator.generate('BOOK'),
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      isbn: '978-0201616224',
      publishYear: 1999,
      genre: 'Programming',
      copiesAvailable: 2
    }),
    libraryService.addBook({
      id: idGenerator.generate('BOOK'),
      title: 'Design Patterns',
      author: 'Gang of Four',
      isbn: '978-0201633612',
      publishYear: 1994,
      genre: 'Software Engineering',
      copiesAvailable: 2
    }),
    libraryService.addBook({
      id: idGenerator.generate('BOOK'),
      title: 'JavaScript: The Good Parts',
      author: 'Douglas Crockford',
      isbn: '978-0596517748',
      publishYear: 2008,
      genre: 'Programming',
      copiesAvailable: 1
    })
  ]);

  console.log(`   Added ${books.length} books\n`);

  // Register members
  console.log('3. Registering library members...');
  const members = await Promise.all([
    libraryService.registerMember({
      id: idGenerator.generate('MEM'),
      name: 'Alice Johnson',
      email: 'alice@example.com',
      membershipType: 'premium'
    }),
    libraryService.registerMember({
      id: idGenerator.generate('MEM'),
      name: 'Bob Smith',
      email: 'bob@example.com',
      membershipType: 'standard'
    }),
    libraryService.registerMember({
      id: idGenerator.generate('MEM'),
      name: 'Charlie Brown',
      email: 'charlie@example.com',
      membershipType: 'student'
    })
  ]);

  console.log(`   Registered ${members.length} members\n`);

  // Search functionality (Strategy Pattern)
  console.log('4. Demonstrating search functionality...');
  
  console.log('   Searching by title "Clean"...');
  const titleResults = await searchService.searchByTitle('Clean');
  console.log(`   Found ${titleResults.length} book(s):`, titleResults.map(b => b.title));

  console.log('\n   Searching by author "Martin"...');
  const authorResults = await searchService.searchByAuthor('Martin');
  console.log(`   Found ${authorResults.length} book(s):`, authorResults.map(b => b.title));

  console.log('\n   Searching by genre "Programming"...');
  const genreResults = await searchService.searchByGenre('Programming');
  console.log(`   Found ${genreResults.length} book(s):`, genreResults.map(b => b.title));

  console.log('\n   Advanced search (genre: Programming, availableOnly: true)...');
  const advancedResults = await searchService.advancedSearch({
    genre: 'Programming',
    availableOnly: true
  });
  console.log(`   Found ${advancedResults.length} book(s):`, advancedResults.map(b => b.title));
  console.log();

  // Borrow books
  console.log('5. Borrowing books...');
  await libraryService.borrowBook(members[0].id, books[0].id);
  await libraryService.borrowBook(members[1].id, books[1].id);
  await libraryService.borrowBook(members[0].id, books[2].id);
  console.log();

  // Check member's borrowed books
  console.log('6. Checking borrowed books...');
  const aliceBorrowed = await libraryService.getMemberBorrowedBooks(members[0].id);
  console.log(`   ${members[0].name} has borrowed ${aliceBorrowed.length} book(s):`);
  aliceBorrowed.forEach(({ book, borrowDate }) => {
    console.log(`   - "${book.title}" (borrowed: ${borrowDate.toLocaleDateString()})`);
  });
  console.log();

  // Return a book
  console.log('7. Returning books...');
  await libraryService.returnBook(members[0].id, books[0].id);
  console.log();

  // Check available books
  console.log('8. Checking available books...');
  const availableBooks = await libraryService.getAvailableBooks();
  console.log(`   Available books (${availableBooks.length}):`);
  availableBooks.forEach(book => {
    console.log(`   - "${book.title}" (${book.copiesAvailable} copies available)`);
  });
  console.log();

  // Statistics
  console.log('9. Library Statistics:');
  const stats = await libraryService.getStatistics();
  console.log(`   Total Books: ${stats.totalBooks}`);
  console.log(`   Total Copies: ${stats.totalCopies}`);
  console.log(`   Available Copies: ${stats.availableCopies}`);
  console.log(`   Borrowed Copies: ${stats.borrowedCopies}`);
  console.log(`   Total Members: ${stats.totalMembers}`);
  console.log(`   Total Transactions: ${stats.totalTransactions}`);
  console.log(`   Utilization Rate: ${stats.utilizationRate}%`);
  console.log();

  // Error handling demonstration
  console.log('10. Error Handling Examples:');
  try {
    await libraryService.borrowBook(members[1].id, books[0].id);
  } catch (error) {
    console.log(`   ❌ Expected error: ${error.message}`);
  }

  try {
    // Try to borrow more than allowed
    await libraryService.borrowBook(members[2].id, books[2].id); // Student can borrow max 2
    await libraryService.borrowBook(members[2].id, books[3].id);
    await libraryService.borrowBook(members[2].id, books[0].id); // This should fail
  } catch (error) {
    console.log(`   ❌ Expected error: ${error.message}`);
  }

  console.log('\n=== Demo Complete ===');
}

// Run the example
runExample().catch(console.error);
