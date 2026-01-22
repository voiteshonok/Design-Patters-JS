import { EBook } from './EBook';
import { PaperBook } from './PaperBook';

export interface BookVisitor {
  visitEBook(ebook: EBook): void;
  visitPaperBook(paperBook: PaperBook): void;
}

