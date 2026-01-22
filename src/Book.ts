import { BookVisitor } from './BookVisitor';

export abstract class Book {
  constructor(
    public author: string,
    public title: string,
    public year: number
  ) {}

  abstract clone(): Book;
  abstract accept(visitor: BookVisitor): void;
}

