import { Book } from './Book';
import { BookVisitor } from './BookVisitor';

export class EBook extends Book {
  constructor(
    author: string,
    title: string,
    year: number,
    public format: string,
    public quality: number // от 1 до 10
  ) {
    super(author, title, year);
  }

  clone(): EBook {
    return new EBook(
      this.author,
      this.title,
      this.year,
      this.format,
      this.quality
    );
  }

  accept(visitor: BookVisitor): void {
    visitor.visitEBook(this);
  }
}

