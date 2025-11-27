import { Point } from '../src/domain/entities/Point.js';
import { Cube } from '../src/domain/entities/Cube.js';
import CubeCalculator from '../src/domain/calculators/CubeCalculator.js';
import InvalidCubeException from '../src/errors/InvalidCubeException.js';

type CubeSetup = {
  minX: number;
  minY: number;
  minZ: number;
  edgeLength: number;
};

const createCube = ({
  minX, minY, minZ, edgeLength,
}: CubeSetup): Cube => {
  const maxX = minX + edgeLength;
  const maxY = minY + edgeLength;
  const maxZ = minZ + edgeLength;

  const points = [
    { x: minX, y: minY, z: minZ },
    { x: maxX, y: minY, z: minZ },
    { x: maxX, y: maxY, z: minZ },
    { x: minX, y: maxY, z: minZ },
    { x: minX, y: minY, z: maxZ },
    { x: maxX, y: minY, z: maxZ },
    { x: maxX, y: maxY, z: maxZ },
    { x: minX, y: maxY, z: maxZ },
  ].map((coordinates) => new Point(coordinates));

  return new Cube({
    id: 'cube:test',
    points,
  });
};

describe('CubeCalculator', () => {
  describe('calculateSurfaceArea', () => {
    it('computes the surface area for a valid cube', () => {
      const cube = createCube({
        minX: -1, minY: -1, minZ: -1, edgeLength: 2,
      });
      expect(CubeCalculator.calculateSurfaceArea(cube)).toBe(24);
    });
  });

  describe('calculateVolume', () => {
    it('computes the volume for a valid cube', () => {
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 3,
      });
      expect(CubeCalculator.calculateVolume(cube)).toBe(27);
    });
  });

  describe('liesOnCoordinatePlane', () => {
    it('returns true when a cube face lies on a coordinate plane', () => {
      const cube = createCube({
        minX: 0, minY: 2, minZ: 2, edgeLength: 4,
      });
      expect(CubeCalculator.liesOnCoordinatePlane(cube)).toBe(true);
    });

    it('returns false when the cube floats away from coordinate planes', () => {
      const cube = createCube({
        minX: 2, minY: 2, minZ: 2, edgeLength: 4,
      });
      expect(CubeCalculator.liesOnCoordinatePlane(cube)).toBe(false);
    });
  });

  describe('calculateVolumeRatioByPlane', () => {
    it('splits volumes evenly when the cube is centered on the slicing plane', () => {
      const cube = createCube({
        minX: -1, minY: -1, minZ: -1, edgeLength: 2,
      });
      expect(CubeCalculator.calculateVolumeRatioByPlane(cube, 'xy')).toEqual([4, 4]);
    });

    it('computes proportional volumes when slicing off-center', () => {
      const cube = createCube({
        minX: -1, minY: 3, minZ: 5, edgeLength: 4,
      });
      const volumes = CubeCalculator.calculateVolumeRatioByPlane(cube, 'yz');
      expect(volumes[0]).toBe(16);
      expect(volumes[1]).toBe(48);
    });

    it('throws InvalidCubeException when the plane misses the cube entirely', () => {
      const cube = createCube({
        minX: 2, minY: 2, minZ: 2, edgeLength: 3,
      });
      expect(() => CubeCalculator.calculateVolumeRatioByPlane(cube, 'xy')).toThrow(
        InvalidCubeException,
      );
    });
  });
});
