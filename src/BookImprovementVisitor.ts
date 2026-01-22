import { BookVisitor } from './BookVisitor';
import { EBook } from './EBook';
import { PaperBook } from './PaperBook';

export class BookImprovementVisitor implements BookVisitor {
  visitEBook(ebook: EBook): void {
    // улучшаем качество электронной книги, если это возможно
    ebook.quality = Math.min(10, ebook.quality + 1);
  }

  visitPaperBook(paperBook: PaperBook): void {
    // улучшаем обложку бумажной книги
    paperBook.coverCondition = Math.min(10, paperBook.coverCondition + 1);
  }
}

