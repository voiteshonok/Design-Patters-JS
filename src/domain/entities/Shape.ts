import { Point } from './Point.js';
import { Observer } from '../observers/Observer.js';
import { Observable } from '../observers/Observable.js';

export type ShapeProps = {
  id: string;
  points: Point[];
};

export class Shape implements Observable {
  public readonly id: string;

  private pointsStorage: Point[];

  private observers: Observer[] = [];

  constructor({ id, points }: ShapeProps) {
    this.id = id;
    this.pointsStorage = points;
  }

  public get points(): Point[] {
    return [...this.pointsStorage];
  }

  protected setPoints(newPoints: Point[]): void {
    this.pointsStorage = newPoints;
    this.notifyObservers();
  }

  addObserver(observer: Observer): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  removeObserver(observer: Observer): void {
    const index = this.observers.indexOf(observer);
    if (index !== -1) {
      this.observers.splice(index, 1);
    }
  }

  notifyObservers(): void {
    this.observers.forEach((observer) => {
      observer.update(this);
    });
  }
}
