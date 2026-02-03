/**
 * Strategy Pattern
 * Different search strategies for finding books
 */

// Base search strategy interface
export class SearchStrategy {
  search(books, criteria) {
    throw new Error('search() must be implemented by subclass');
  }
}

// Search by title
export class TitleSearchStrategy extends SearchStrategy {
  search(books, criteria) {
    const searchTerm = criteria.toLowerCase();
    return books.filter(book => 
      book.title.toLowerCase().includes(searchTerm)
    );
  }
}

// Search by author
export class AuthorSearchStrategy extends SearchStrategy {
  search(books, criteria) {
    const searchTerm = criteria.toLowerCase();
    return books.filter(book => 
      book.author.toLowerCase().includes(searchTerm)
    );
  }
}

// Search by ISBN
export class ISBNSearchStrategy extends SearchStrategy {
  search(books, criteria) {
    return books.filter(book => book.isbn === criteria);
  }
}

// Search by genre
export class GenreSearchStrategy extends SearchStrategy {
  search(books, criteria) {
    const searchTerm = criteria.toLowerCase();
    return books.filter(book => 
      book.genre && book.genre.toLowerCase() === searchTerm
    );
  }
}

// Advanced search combining multiple criteria
export class AdvancedSearchStrategy extends SearchStrategy {
  search(books, criteria) {
    return books.filter(book => {
      let matches = true;
      
      if (criteria.title) {
        matches = matches && book.title.toLowerCase().includes(criteria.title.toLowerCase());
      }
      if (criteria.author) {
        matches = matches && book.author.toLowerCase().includes(criteria.author.toLowerCase());
      }
      if (criteria.genre) {
        matches = matches && book.genre && book.genre.toLowerCase() === criteria.genre.toLowerCase();
      }
      if (criteria.publishYear) {
        matches = matches && book.publishYear === criteria.publishYear;
      }
      if (criteria.availableOnly) {
        matches = matches && book.isAvailable();
      }
      
      return matches;
    });
  }
}

// Context class that uses the strategy
export class BookSearchContext {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  executeSearch(books, criteria) {
    if (!this.strategy) {
      throw new Error('Search strategy not set');
    }
    return this.strategy.search(books, criteria);
  }
}
