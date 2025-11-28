import { Shape } from './Shape.js';
import type { ShapeProps } from './Shape.js';
import { Point } from './Point.js';

export type EllipseProps = ShapeProps;

export class Ellipse extends Shape {
  public toString(): string {
    return `Ellipse(id: ${this.id}, points: ${this.points.map((point) => `(${point.x}, ${point.y}, ${point.z})`).join(', ')})`;
  }

  public updateFirstPoint(newPoint: Point): void {
    const currentPoints = this.points;
    if (currentPoints.length === 0) {
      throw new Error('Cannot update first point: ellipse has no points');
    }
    const updatedPoints = [newPoint, ...currentPoints.slice(1)];
    this.setPoints(updatedPoints);
  }
}

export default Ellipse;
