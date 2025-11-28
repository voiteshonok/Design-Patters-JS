import { Ellipse } from '../entities/Ellipse.js';
import InvalidEllipseException from '../../errors/InvalidEllipseException.js';
import EllipseValidator from '../validators/EllipseValidator.js';

type Radii = {
  rx: number;
  ry: number;
};

class EllipseCalculator {
  private static readonly validator = new EllipseValidator();

  static calculateArea(ellipse: Ellipse): number {
    EllipseCalculator.validator.validate(ellipse);
    const { rx, ry } = EllipseCalculator.extractRadii(ellipse);
    return Math.PI * rx * ry;
  }

  static calculatePerimeter(ellipse: Ellipse): number {
    EllipseCalculator.validator.validate(ellipse);
    const { rx, ry } = EllipseCalculator.extractRadii(ellipse);
    const sum = rx + ry;

    if (sum === 0) {
      return 0;
    }

    const difference = rx - ry;
    const h = (difference * difference) / (sum * sum);

    return Math.PI * sum * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
  }

  static isCircle(ellipse: Ellipse): boolean {
    EllipseCalculator.validator.validate(ellipse);
    const { rx, ry } = EllipseCalculator.extractRadii(ellipse);
    return Math.abs(rx - ry) < Number.EPSILON;
  }

  static calculateDistanceToOrigin(ellipse: Ellipse): number {
    EllipseCalculator.validator.validate(ellipse);
    const [firstPoint, secondPoint] = ellipse.points;

    if (!firstPoint || !secondPoint) {
      throw new InvalidEllipseException('Ellipse must be defined by two points to calculate distance to origin.');
    }

    const centerX = (firstPoint.x + secondPoint.x) / 2;
    const centerY = (firstPoint.y + secondPoint.y) / 2;

    return Math.sqrt(centerX * centerX + centerY * centerY);
  }

  private static extractRadii(ellipse: Ellipse): Radii {
    EllipseCalculator.validator.validate(ellipse);
    const [firstPoint, secondPoint] = ellipse.points;

    if (!firstPoint || !secondPoint) {
      throw new InvalidEllipseException('Ellipse must be defined by two points to calculate metrics.');
    }

    const rx = Math.abs(firstPoint.x - secondPoint.x) / 2;
    const ry = Math.abs(firstPoint.y - secondPoint.y) / 2;

    if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx <= 0 || ry <= 0) {
      throw new InvalidEllipseException('Ellipse radii must be positive finite numbers.');
    }

    return { rx, ry };
  }
}

export default EllipseCalculator;
