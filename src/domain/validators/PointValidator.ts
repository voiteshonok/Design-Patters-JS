import { Point } from '../entities/Point.js';
import InvalidPointException from '../../errors/InvalidPointException.js';

class PointValidator {
  static validate(point: Point): void {
    const { x, y, z } = point;

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      throw new InvalidPointException('Coordinates must be finite numbers');
    }
  }
}

export default PointValidator;
