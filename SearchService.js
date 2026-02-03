/**
 * Search Service
 * Uses Strategy pattern for flexible book searching
 */
import {
  BookSearchContext,
  TitleSearchStrategy,
  AuthorSearchStrategy,
  ISBNSearchStrategy,
  GenreSearchStrategy,
  AdvancedSearchStrategy
} from '../patterns/Strategy.js';

export class SearchService {
  constructor(bookRepository) {
    this.bookRepository = bookRepository;
    this.searchContext = new BookSearchContext(new TitleSearchStrategy());
  }

  async searchByTitle(title) {
    this.searchContext.setStrategy(new TitleSearchStrategy());
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, title);
  }

  async searchByAuthor(author) {
    this.searchContext.setStrategy(new AuthorSearchStrategy());
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, author);
  }

  async searchByISBN(isbn) {
    this.searchContext.setStrategy(new ISBNSearchStrategy());
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, isbn);
  }

  async searchByGenre(genre) {
    this.searchContext.setStrategy(new GenreSearchStrategy());
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, genre);
  }

  async advancedSearch(criteria) {
    this.searchContext.setStrategy(new AdvancedSearchStrategy());
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, criteria);
  }

  async searchWithCustomStrategy(strategy, criteria) {
    this.searchContext.setStrategy(strategy);
    const books = await this.bookRepository.findAll();
    return this.searchContext.executeSearch(books, criteria);
  }
}
