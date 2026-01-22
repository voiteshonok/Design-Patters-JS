import { Book } from './Book';
import { BookVisitor } from './BookVisitor';

export class PaperBook extends Book {
  constructor(
    author: string,
    title: string,
    year: number,
    public coverCondition: number // от 1 до 10
  ) {
    super(author, title, year);
  }

  clone(): PaperBook {
    return new PaperBook(
      this.author,
      this.title,
      this.year,
      this.coverCondition
    );
  }

  accept(visitor: BookVisitor): void {
    visitor.visitPaperBook(this);
  }
}

