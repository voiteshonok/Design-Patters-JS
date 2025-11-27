import { Shape } from '../entities/Shape.js';
import type { ShapeValidator } from './ShapeValidator.js';
import PointValidator from './PointValidator.js';
import InvalidEllipseException from '../../errors/InvalidEllipseException.js';

class EllipseValidator implements ShapeValidator {
  private readonly pointValidator = PointValidator;

  validate(shape: Shape): void {
    EllipseValidator.assertPointCount(shape);

    shape.points.forEach((point) => {
      this.pointValidator.validate(point);
    });

    EllipseValidator.assertDistinctAxes(shape);
  }

  private static assertPointCount(shape: Shape): void {
    if (shape.points.length !== 2) {
      throw new InvalidEllipseException('Ellipse must be defined by exactly two points.');
    }
  }

  private static assertDistinctAxes(shape: Shape): void {
    const [firstPoint, secondPoint] = shape.points;

    if (!firstPoint || !secondPoint) {
      throw new InvalidEllipseException('Ellipse must be defined by two valid points.');
    }

    const deltaX = Math.abs(firstPoint.x - secondPoint.x);
    const deltaY = Math.abs(firstPoint.y - secondPoint.y);

    if (deltaX === 0 || deltaY === 0) {
      throw new InvalidEllipseException('Ellipse points must form a rectangle; edges cannot lie on a single line.');
    }
  }
}

export default EllipseValidator;
