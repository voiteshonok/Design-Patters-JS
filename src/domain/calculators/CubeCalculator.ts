import { Cube } from '../entities/Cube.js';
import CubeValidator from '../validators/CubeValidator.js';
import InvalidCubeException from '../../errors/InvalidCubeException.js';

type CoordinatePlane = 'xy' | 'yz' | 'xz';

type CubeDimensions = {
  edgeLength: number;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    minZ: number;
    maxZ: number;
  };
};

class CubeCalculator {
  private static readonly validator = new CubeValidator();

  static calculateSurfaceArea(cube: Cube): number {
    const { edgeLength } = CubeCalculator.extractDimensions(cube);
    return 6 * edgeLength * edgeLength;
  }

  static calculateVolume(cube: Cube): number {
    const { edgeLength } = CubeCalculator.extractDimensions(cube);
    return edgeLength ** 3;
  }

  static liesOnCoordinatePlane(cube: Cube): boolean {
    const {
      bounds: {
        minX, maxX, minY, maxY, minZ, maxZ,
      },
    } = CubeCalculator.extractDimensions(cube);

    return (
      CubeCalculator.intersectsPlane(minX, maxX)
      || CubeCalculator.intersectsPlane(minY, maxY)
      || CubeCalculator.intersectsPlane(minZ, maxZ)
    );
  }

  static calculateVolumeRatioByPlane(
    cube: Cube,
    plane: CoordinatePlane,
  ): [number, number] {
    const { edgeLength, bounds } = CubeCalculator.extractDimensions(cube);
    const baseArea = edgeLength * edgeLength;

    const [minCoordinate, maxCoordinate] = CubeCalculator.selectAxisBounds(
      bounds,
      plane,
    );

    if (minCoordinate > 0 || maxCoordinate < 0) {
      throw new InvalidCubeException(
        'The specified coordinate plane does not intersect the cube.',
      );
    }

    const firstHeight = CubeCalculator.sliceHeight(minCoordinate, 0);
    const secondHeight = CubeCalculator.sliceHeight(0, maxCoordinate);

    return [firstHeight * baseArea, secondHeight * baseArea];
  }

  private static extractDimensions(cube: Cube): CubeDimensions {
    CubeCalculator.validator.validate(cube);

    const xs = cube.points.map((point) => point.x);
    const ys = cube.points.map((point) => point.y);
    const zs = cube.points.map((point) => point.z);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);

    const edgeLengthX = maxX - minX;
    const edgeLengthY = maxY - minY;
    const edgeLengthZ = maxZ - minZ;

    if (
      !CubeCalculator.areEdgesConsistent(edgeLengthX, edgeLengthY)
      || !CubeCalculator.areEdgesConsistent(edgeLengthX, edgeLengthZ)
    ) {
      throw new InvalidCubeException(
        'All cube edges must be of equal length to perform calculations.',
      );
    }

    return {
      edgeLength: edgeLengthX,
      bounds: {
        minX, maxX, minY, maxY, minZ, maxZ,
      },
    };
  }

  private static areEdgesConsistent(
    firstLength: number,
    secondLength: number,
  ): boolean {
    return Math.abs(firstLength - secondLength) <= Number.EPSILON;
  }

  private static intersectsPlane(min: number, max: number): boolean {
    return min === 0 || max === 0;
  }

  private static selectAxisBounds(
    bounds: CubeDimensions['bounds'],
    plane: CoordinatePlane,
  ): [number, number] {
    switch (plane) {
      case 'yz':
        return [bounds.minX, bounds.maxX];
      case 'xz':
        return [bounds.minY, bounds.maxY];
      case 'xy':
        return [bounds.minZ, bounds.maxZ];
      default:
        return [bounds.minX, bounds.maxX];
    }
  }

  private static sliceHeight(min: number, max: number): number {
    return Math.max(0, max - min);
  }

  static calculateMinDistanceToOrigin(cube: Cube): number {
    CubeCalculator.validator.validate(cube);

    if (cube.points.length === 0) {
      throw new InvalidCubeException('Cube must have at least one point to calculate distance to origin.');
    }

    const distances = cube.points.map((point) => {
      const { x, y, z } = point;
      return Math.sqrt(x * x + y * y + z * z);
    });

    return Math.min(...distances);
  }
}

export default CubeCalculator;
