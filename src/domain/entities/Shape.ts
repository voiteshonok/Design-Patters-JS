import { Point } from './Point.js';

export type ShapeProps = {
  id: string;
  points: Point[];
};

export class Shape {
  public readonly id: string;

  public readonly points: Point[];

  constructor({ id, points }: ShapeProps) {
    this.id = id;
    this.points = points;
  }
}
