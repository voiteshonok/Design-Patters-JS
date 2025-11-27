import { Point } from '../src/domain/entities/Point.js';
import { Ellipse } from '../src/domain/entities/Ellipse.js';
import EllipseCalculator from '../src/domain/calculators/EllipseCalculator.js';
import InvalidEllipseException from '../src/errors/InvalidEllipseException.js';

describe('EllipseCalculator', () => {
  const createEllipse = (points: Array<{ x: number; y: number; z?: number }>): Ellipse => {
    const pointInstances = points.map((point) => new Point(point));
    return new Ellipse({
      id: 'ellipse:test',
      points: pointInstances,
    });
  };

  describe('calculateArea', () => {
    it('calculates the area for a valid ellipse', () => {
      const ellipse = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ]);
      const area = EllipseCalculator.calculateArea(ellipse);
      expect(area).toBeCloseTo(Math.PI * 5 * 3);
    });

    it('throws InvalidEllipseException for invalid ellipse data', () => {
      const ellipse = createEllipse([
        { x: 0, y: 0 },
        { x: 0, y: 4 },
      ]);
      expect(() => EllipseCalculator.calculateArea(ellipse)).toThrow(InvalidEllipseException);
    });
  });

  describe('calculatePerimeter', () => {
    it('approximates the perimeter for a valid ellipse', () => {
      const ellipse = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ]);
      const perimeter = EllipseCalculator.calculatePerimeter(ellipse);
      const rx = 4;
      const ry = 2;
      const sum = rx + ry;
      const difference = rx - ry;
      const h = (difference * difference) / (sum * sum);
      const expected = Math.PI * sum * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
      expect(perimeter).toBeCloseTo(expected);
    });

    it('throws InvalidEllipseException when radii collapse to a line', () => {
      const ellipse = createEllipse([
        { x: -3, y: 0 },
        { x: 3, y: 0 },
      ]);
      expect(() => EllipseCalculator.calculatePerimeter(ellipse)).toThrow(InvalidEllipseException);
    });
  });

  describe('isCircle', () => {
    it('returns true when both radii are equal', () => {
      const ellipse = createEllipse([
        { x: -2, y: -2 },
        { x: 2, y: 2 },
      ]);
      expect(EllipseCalculator.isCircle(ellipse)).toBe(true);
    });

    it('returns false when radii differ', () => {
      const ellipse = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ]);
      expect(EllipseCalculator.isCircle(ellipse)).toBe(false);
    });

    it('throws InvalidEllipseException when ellipse definition is invalid', () => {
      const ellipse = createEllipse([
        { x: -3, y: 1 },
        { x: -3, y: 5 },
      ]);
      expect(() => EllipseCalculator.isCircle(ellipse)).toThrow(InvalidEllipseException);
    });
  });
});
