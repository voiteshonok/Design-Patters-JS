import { Shape } from '../entities/Shape.js';
import type { ShapeValidator } from './ShapeValidator.js';
import PointValidator from './PointValidator.js';
import InvalidCubeException from '../../errors/InvalidCubeException.js';

class CubeValidator implements ShapeValidator {
  private readonly pointValidator = PointValidator;

  private static EXPECTED_POINT_COUNT = 8;

  validate(shape: Shape): void {
    CubeValidator.assertPointCount(shape);

    shape.points.forEach((point) => {
      this.pointValidator.validate(point);
    });

    CubeValidator.assertCubeAxes(shape);
  }

  private static assertPointCount(shape: Shape): void {
    if (shape.points.length !== CubeValidator.EXPECTED_POINT_COUNT) {
      throw new InvalidCubeException('Cube must contain exactly eight points.');
    }
  }

  private static assertCubeAxes(shape: Shape): void {
    const axisLengths = CubeValidator.collectAxisLengths(shape);

    if (axisLengths.size === 0) {
      throw new InvalidCubeException('Cube edges must have measurable length.');
    }

    if (axisLengths.size > 1) {
      throw new InvalidCubeException('All cube edges must be of equal length.');
    }
  }

  private static collectAxisLengths(shape: Shape): Set<number> {
    const lengths = new Set<number>();

    shape.points.forEach((point) => {
      const neighbours = CubeValidator.findAlignedNeighbours(shape, point);

      if (neighbours.length !== 3) {
        throw new InvalidCubeException('Each cube corner must align with three edges.');
      }

      neighbours.forEach((neighbour) => {
        lengths.add(CubeValidator.calculateDistance(point, neighbour));
      });
    });

    return lengths;
  }

  private static findAlignedNeighbours(
    shape: Shape,
    point: Shape['points'][number],
  ): Shape['points'] {
    return shape.points.filter(
      (candidate) => CubeValidator.isAlignedAlongSingleAxis(point, candidate),
    );
  }

  private static isAlignedAlongSingleAxis(
    source: Shape['points'][number],
    target: Shape['points'][number],
  ): boolean {
    if (source === target) {
      return false;
    }

    const axisDifferences = [
      Math.abs(source.x - target.x),
      Math.abs(source.y - target.y),
      Math.abs(source.z - target.z),
    ];

    const nonZeroAxes = axisDifferences.filter(
      (difference) => difference !== 0,
    );
    const zeroAxes = axisDifferences.length - nonZeroAxes.length;

    if (nonZeroAxes.length !== 1 || zeroAxes !== 2) {
      return false;
    }

    const [edgeLength] = nonZeroAxes;

    return (edgeLength ?? 0) > 0;
  }

  private static calculateDistance(
    source: Shape['points'][number],
    target: Shape['points'][number],
  ): number {
    const deltaX = Math.abs(source.x - target.x);
    const deltaY = Math.abs(source.y - target.y);
    const deltaZ = Math.abs(source.z - target.z);

    return deltaX + deltaY + deltaZ;
  }
}

export default CubeValidator;
