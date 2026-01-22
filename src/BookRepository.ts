import { Book } from './Book';

type BookEntry = {
  book: Book;
  isAvailable: boolean;
};

export class BookRepository {
  private books: Map<string, BookEntry> = new Map();

  addBook(bookId: string, book: Book, isAvailable: boolean = true): void {
    this.books.set(bookId, { book, isAvailable });
  }

  removeBook(bookId: string): boolean {
    return this.books.delete(bookId);
  }

  findBook(bookId: string): Book | null {
    const entry = this.books.get(bookId);
    return entry ? entry.book : null;
  }

  getBookEntry(bookId: string): BookEntry | null {
    return this.books.get(bookId) || null;
  }

  isBookAvailable(bookId: string): boolean {
    const entry = this.books.get(bookId);
    return entry ? entry.isAvailable : false;
  }

  setBookAvailability(bookId: string, isAvailable: boolean): boolean {
    const entry = this.books.get(bookId);
    if (entry) {
      entry.isAvailable = isAvailable;
      return true;
    }
    return false;
  }

  getAllBooks(): Map<string, BookEntry> {
    return new Map(this.books);
  }
}

