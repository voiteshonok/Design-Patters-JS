import { BookRepository } from './BookRepository';
import { Book } from './Book';
import { BookImprovementVisitor } from './BookImprovementVisitor';

export class LibraryFacade {
  private bookRepository: BookRepository;
  private improvementVisitor: BookImprovementVisitor;

  constructor() {
    this.bookRepository = new BookRepository();
    this.improvementVisitor = new BookImprovementVisitor();
  }

  borrowBook(bookId: string, reader: string): boolean {
    const entry = this.bookRepository.getBookEntry(bookId);
    
    if (!entry) {
      console.log(`Книга с ID ${bookId} не найдена.`);
      return false;
    }

    if (!entry.isAvailable) {
      console.log(`Книга "${entry.book.title}" уже выдана.`);
      return false;
    }

    this.bookRepository.setBookAvailability(bookId, false);
    console.log(`Книга "${entry.book.title}" выдана читателю ${reader}.`);
    return true;
  }

  returnBook(bookId: string, reader: string): void {
    const entry = this.bookRepository.getBookEntry(bookId);
    
    if (!entry) {
      console.log(`Книга с ID ${bookId} не найдена.`);
      return;
    }

    if (entry.isAvailable) {
      console.log(`Книга "${entry.book.title}" уже была возвращена.`);
      return;
    }

    this.bookRepository.setBookAvailability(bookId, true);
    console.log(`Книга "${entry.book.title}" возвращена читателем ${reader}.`);
  }

  improveBook(bookId: string): void {
    const book = this.bookRepository.findBook(bookId);
    
    if (!book) {
      console.log(`Книга с ID ${bookId} не найдена.`);
      return;
    }

    book.accept(this.improvementVisitor);
    console.log(`Книга "${book.title}" улучшена.`);
  }

  addBook(bookId: string, book: Book, isAvailable: boolean = true): void {
    this.bookRepository.addBook(bookId, book, isAvailable);
    console.log(`Книга "${book.title}" добавлена в библиотеку.`);
  }

  removeBook(bookId: string): boolean {
    const book = this.bookRepository.findBook(bookId);
    if (book) {
      const removed = this.bookRepository.removeBook(bookId);
      if (removed) {
        console.log(`Книга "${book.title}" удалена из библиотеки.`);
      }
      return removed;
    }
    return false;
  }

  getBookInfo(bookId: string): void {
    const entry = this.bookRepository.getBookEntry(bookId);
    if (entry) {
      const book = entry.book;
      console.log(`ID: ${bookId}`);
      console.log(`Название: ${book.title}`);
      console.log(`Автор: ${book.author}`);
      console.log(`Год: ${book.year}`);
      console.log(`Доступна: ${entry.isAvailable ? 'Да' : 'Нет'}`);
      
      if ('format' in book && 'quality' in book) {
        console.log(`Формат: ${(book as any).format}`);
        console.log(`Качество: ${(book as any).quality}/10`);
      }
      
      if ('coverCondition' in book) {
        console.log(`Состояние обложки: ${(book as any).coverCondition}/10`);
      }
    } else {
      console.log(`Книга с ID ${bookId} не найдена.`);
    }
  }
}

