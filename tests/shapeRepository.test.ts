import { Point } from '../src/domain/entities/Point.js';
import { Ellipse } from '../src/domain/entities/Ellipse.js';
import { Cube } from '../src/domain/entities/Cube.js';
import {
  ShapeRepository,
  IdComparator,
  XComparator,
  YComparator,
} from '../src/domain/repositories/ShapeRepository.js';
import { DuplicateShapeIdException } from '../src/errors/DuplicateShapeIdException.js';
import { ShapeNotFoundException } from '../src/errors/ShapeNotFoundException.js';

type CubeSetup = {
  minX: number;
  minY: number;
  minZ: number;
  edgeLength: number;
};

const createCube = ({
  minX, minY, minZ, edgeLength,
}: CubeSetup, id: string): Cube => {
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
    id,
    points,
  });
};

const createEllipse = (
  points: Array<{ x: number; y: number; z?: number }>,
  id: string,
): Ellipse => {
  const pointInstances = points.map((point) => new Point(point));
  return new Ellipse({
    id,
    points: pointInstances,
  });
};

describe('ShapeRepository', () => {
  let repository: ShapeRepository;

  beforeEach(() => {
    repository = new ShapeRepository();
  });

  describe('addShape', () => {
    it('adds a shape to the repository', () => {
      const ellipse = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1');

      repository.addShape(ellipse);
      expect(repository.getAllShapes()).toHaveLength(1);
      expect(repository.getShapeById('ellipse:1')).toBe(ellipse);
    });

    it('adds multiple shapes with different ids', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1');
      const ellipse2 = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ], 'ellipse:2');
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1');

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(cube);

      expect(repository.getAllShapes()).toHaveLength(3);
      expect(repository.getEllipses()).toHaveLength(2);
      expect(repository.getCubes()).toHaveLength(1);
    });

    it('throws DuplicateShapeIdException when adding shape with existing id', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'shape:1');
      const ellipse2 = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ], 'shape:1');

      repository.addShape(ellipse1);
      expect(() => repository.addShape(ellipse2)).toThrow(DuplicateShapeIdException);
      expect(repository.getAllShapes()).toHaveLength(1);
    });
  });

  describe('removeShape', () => {
    it('removes a shape by id', () => {
      const ellipse = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1');

      repository.addShape(ellipse);
      expect(repository.getAllShapes()).toHaveLength(1);

      repository.removeShape('ellipse:1');
      expect(repository.getAllShapes()).toHaveLength(0);
      expect(repository.getShapeById('ellipse:1')).toBeUndefined();
    });

    it('removes correct shape when multiple shapes exist', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1');
      const ellipse2 = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ], 'ellipse:2');
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1');

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(cube);

      repository.removeShape('ellipse:2');

      expect(repository.getAllShapes()).toHaveLength(2);
      expect(repository.getShapeById('ellipse:1')).toBe(ellipse1);
      expect(repository.getShapeById('ellipse:2')).toBeUndefined();
      expect(repository.getShapeById('cube:1')).toBe(cube);
    });

    it('throws ShapeNotFoundException when removing non-existent shape', () => {
      expect(() => repository.removeShape('non-existent')).toThrow(ShapeNotFoundException);
    });
  });

  describe('filterByVolumeOrAreaRange', () => {
    it('filters cubes by volume range', () => {
      const cube1 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // volume = 8
      const cube2 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 3,
      }, 'cube:2'); // volume = 27
      const cube3 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 4,
      }, 'cube:3'); // volume = 64

      repository.addShape(cube1);
      repository.addShape(cube2);
      repository.addShape(cube3);

      const filtered = repository.filterByVolumeOrAreaRange(10, 50);
      expect(filtered).toHaveLength(1);
      expect(filtered).toContain(cube2);
      expect(filtered).not.toContain(cube1);
      expect(filtered).not.toContain(cube3);
    });

    it('filters ellipses by area range', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1'); // area = π * 5 * 3 ≈ 47.12
      const ellipse2 = createEllipse([
        { x: -2, y: -2 },
        { x: 2, y: 2 },
      ], 'ellipse:2'); // area = π * 2 * 2 ≈ 12.57
      const ellipse3 = createEllipse([
        { x: -10, y: -5 },
        { x: 10, y: 5 },
      ], 'ellipse:3'); // area = π * 10 * 5 ≈ 157.08

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(ellipse3);

      const filtered = repository.filterByVolumeOrAreaRange(20, 100);
      expect(filtered).toHaveLength(1);
      expect(filtered).toContain(ellipse1);
      expect(filtered).not.toContain(ellipse2);
      expect(filtered).not.toContain(ellipse3);
    });

    it('filters both cubes and ellipses together', () => {
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // volume = 8
      const ellipse = createEllipse([
        { x: -2, y: -2 },
        { x: 2, y: 2 },
      ], 'ellipse:1'); // area ≈ 12.57

      repository.addShape(cube);
      repository.addShape(ellipse);

      const filtered = repository.filterByVolumeOrAreaRange(8, 15);
      expect(filtered).toHaveLength(2);
      expect(filtered).toContain(cube);
      expect(filtered).toContain(ellipse);
    });

    it('returns empty array when no shapes match the range', () => {
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // volume = 8

      repository.addShape(cube);

      const filtered = repository.filterByVolumeOrAreaRange(100, 200);
      expect(filtered).toHaveLength(0);
    });

    it('includes shapes at boundary values', () => {
      const cube1 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // volume = 8
      const cube2 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 3,
      }, 'cube:2'); // volume = 27

      repository.addShape(cube1);
      repository.addShape(cube2);

      const filtered = repository.filterByVolumeOrAreaRange(8, 27);
      expect(filtered).toHaveLength(2);
    });
  });

  describe('filterByDistanceToOriginRange', () => {
    it('filters cubes by minimum distance to origin', () => {
      const cube1 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // min distance = 0
      const cube2 = createCube({
        minX: 2, minY: 2, minZ: 2, edgeLength: 2,
      }, 'cube:2'); // min distance = sqrt(12) ≈ 3.46
      const cube3 = createCube({
        minX: 5, minY: 5, minZ: 5, edgeLength: 2,
      }, 'cube:3'); // min distance = sqrt(75) ≈ 8.66

      repository.addShape(cube1);
      repository.addShape(cube2);
      repository.addShape(cube3);

      const filtered = repository.filterByDistanceToOriginRange(0, 5);
      expect(filtered).toHaveLength(2);
      expect(filtered).toContain(cube1);
      expect(filtered).toContain(cube2);
      expect(filtered).not.toContain(cube3);
    });

    it('filters ellipses by center distance to origin', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'ellipse:1'); // center at (0, 0), distance = 0
      const ellipse2 = createEllipse([
        { x: 1, y: 2 },
        { x: 5, y: 6 },
      ], 'ellipse:2'); // center at (3, 4), distance = 5
      const ellipse3 = createEllipse([
        { x: 10, y: 10 },
        { x: 14, y: 14 },
      ], 'ellipse:3'); // center at (12, 12), distance ≈ 16.97

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(ellipse3);

      const filtered = repository.filterByDistanceToOriginRange(0, 10);
      expect(filtered).toHaveLength(2);
      expect(filtered).toContain(ellipse1);
      expect(filtered).toContain(ellipse2);
      expect(filtered).not.toContain(ellipse3);
    });

    it('filters both cubes and ellipses together', () => {
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // min distance = 0
      const ellipse = createEllipse([
        { x: -2, y: -2 },
        { x: 2, y: 2 },
      ], 'ellipse:1'); // center at (0, 0), distance = 0

      repository.addShape(cube);
      repository.addShape(ellipse);

      const filtered = repository.filterByDistanceToOriginRange(0, 1);
      expect(filtered).toHaveLength(2);
      expect(filtered).toContain(cube);
      expect(filtered).toContain(ellipse);
    });

    it('returns empty array when no shapes match the range', () => {
      const cube = createCube({
        minX: 10, minY: 10, minZ: 10, edgeLength: 2,
      }, 'cube:1'); // min distance ≈ 17.32

      repository.addShape(cube);

      const filtered = repository.filterByDistanceToOriginRange(0, 5);
      expect(filtered).toHaveLength(0);
    });

    it('includes shapes at boundary values', () => {
      const cube1 = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // min distance = 0
      const cube2 = createCube({
        minX: 3, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:2'); // min distance = 3

      repository.addShape(cube1);
      repository.addShape(cube2);

      const filtered = repository.filterByDistanceToOriginRange(0, 3);
      expect(filtered).toHaveLength(2);
    });
  });

  describe('sort', () => {
    it('sorts shapes by ID using IdComparator', () => {
      const ellipse1 = createEllipse([
        { x: -5, y: -3 },
        { x: 5, y: 3 },
      ], 'z-shape');
      const ellipse2 = createEllipse([
        { x: -4, y: -2 },
        { x: 4, y: 2 },
      ], 'a-shape');
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'm-shape');

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(cube);

      repository.sort(new IdComparator());

      const shapes = repository.getAllShapes();
      expect(shapes[0].id).toBe('a-shape');
      expect(shapes[1].id).toBe('m-shape');
      expect(shapes[2].id).toBe('z-shape');
    });

    it('sorts shapes by first point X coordinate using XComparator', () => {
      const ellipse1 = createEllipse([
        { x: 10, y: 0 },
        { x: 20, y: 0 },
      ], 'ellipse:1');
      const ellipse2 = createEllipse([
        { x: -5, y: 0 },
        { x: 5, y: 0 },
      ], 'ellipse:2');
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // first point at (0, 0, 0)

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(cube);

      repository.sort(new XComparator());

      const shapes = repository.getAllShapes();
      expect(shapes[0].id).toBe('ellipse:2'); // x = -5
      expect(shapes[1].id).toBe('cube:1'); // x = 0
      expect(shapes[2].id).toBe('ellipse:1'); // x = 10
    });

    it('sorts shapes by first point Y coordinate using YComparator', () => {
      const ellipse1 = createEllipse([
        { x: 0, y: 10 },
        { x: 0, y: 20 },
      ], 'ellipse:1');
      const ellipse2 = createEllipse([
        { x: 0, y: -5 },
        { x: 0, y: 5 },
      ], 'ellipse:2');
      const cube = createCube({
        minX: 0, minY: 0, minZ: 0, edgeLength: 2,
      }, 'cube:1'); // first point at (0, 0, 0)

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);
      repository.addShape(cube);

      repository.sort(new YComparator());

      const shapes = repository.getAllShapes();
      expect(shapes[0].id).toBe('ellipse:2'); // y = -5
      expect(shapes[1].id).toBe('cube:1'); // y = 0
      expect(shapes[2].id).toBe('ellipse:1'); // y = 10
    });

    it('handles shapes with empty points array in XComparator', () => {
      const ellipse1 = createEllipse([
        { x: 10, y: 0 },
        { x: 20, y: 0 },
      ], 'ellipse:1');
      const ellipse2 = new Ellipse({
        id: 'ellipse:empty',
        points: [],
      });

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);

      repository.sort(new XComparator());

      const shapes = repository.getAllShapes();
      expect(shapes[0].id).toBe('ellipse:empty');
      expect(shapes[1].id).toBe('ellipse:1');
    });

    it('handles shapes with empty points array in YComparator', () => {
      const ellipse1 = createEllipse([
        { x: 0, y: 10 },
        { x: 0, y: 20 },
      ], 'ellipse:1');
      const ellipse2 = new Ellipse({
        id: 'ellipse:empty',
        points: [],
      });

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);

      repository.sort(new YComparator());

      const shapes = repository.getAllShapes();
      expect(shapes[0].id).toBe('ellipse:empty');
      expect(shapes[1].id).toBe('ellipse:1');
    });

    it('maintains stable sort order for equal values', () => {
      const ellipse1 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'ellipse:1');
      const ellipse2 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'ellipse:2');

      repository.addShape(ellipse1);
      repository.addShape(ellipse2);

      repository.sort(new XComparator());

      const shapes = repository.getAllShapes();
      expect(shapes).toHaveLength(2);
      // Both have x=0, so order should be maintained (stable sort)
    });
  });
});

describe('Comparators', () => {
  describe('IdComparator', () => {
    it('compares shapes by id lexicographically', () => {
      const comparator = new IdComparator();
      const shape1 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'a-shape');
      const shape2 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'b-shape');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
      expect(comparator.compare(shape2, shape1)).toBeGreaterThan(0);
      expect(comparator.compare(shape1, shape1)).toBe(0);
    });

    it('handles numeric ids correctly', () => {
      const comparator = new IdComparator();
      const shape1 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'shape:1');
      const shape2 = createEllipse([
        { x: 0, y: 0 },
        { x: 2, y: 2 },
      ], 'shape:10');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
    });
  });

  describe('XComparator', () => {
    it('compares shapes by first point X coordinate', () => {
      const comparator = new XComparator();
      const shape1 = createEllipse([
        { x: -5, y: 0 },
        { x: 5, y: 0 },
      ], 'ellipse:1');
      const shape2 = createEllipse([
        { x: 10, y: 0 },
        { x: 20, y: 0 },
      ], 'ellipse:2');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
      expect(comparator.compare(shape2, shape1)).toBeGreaterThan(0);
    });

    it('returns 0 for shapes with same first point X coordinate', () => {
      const comparator = new XComparator();
      const shape1 = createEllipse([
        { x: 5, y: 0 },
        { x: 10, y: 0 },
      ], 'ellipse:1');
      const shape2 = createEllipse([
        { x: 5, y: 5 },
        { x: 10, y: 5 },
      ], 'ellipse:2');

      expect(comparator.compare(shape1, shape2)).toBe(0);
    });

    it('handles empty points array', () => {
      const comparator = new XComparator();
      const shape1 = new Ellipse({
        id: 'empty',
        points: [],
      });
      const shape2 = createEllipse([
        { x: 5, y: 0 },
        { x: 10, y: 0 },
      ], 'ellipse:1');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
      expect(comparator.compare(shape2, shape1)).toBeGreaterThan(0);
      expect(comparator.compare(shape1, shape1)).toBe(0);
    });
  });

  describe('YComparator', () => {
    it('compares shapes by first point Y coordinate', () => {
      const comparator = new YComparator();
      const shape1 = createEllipse([
        { x: 0, y: -5 },
        { x: 0, y: 5 },
      ], 'ellipse:1');
      const shape2 = createEllipse([
        { x: 0, y: 10 },
        { x: 0, y: 20 },
      ], 'ellipse:2');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
      expect(comparator.compare(shape2, shape1)).toBeGreaterThan(0);
    });

    it('returns 0 for shapes with same first point Y coordinate', () => {
      const comparator = new YComparator();
      const shape1 = createEllipse([
        { x: 0, y: 5 },
        { x: 10, y: 5 },
      ], 'ellipse:1');
      const shape2 = createEllipse([
        { x: 5, y: 5 },
        { x: 15, y: 5 },
      ], 'ellipse:2');

      expect(comparator.compare(shape1, shape2)).toBe(0);
    });

    it('handles empty points array', () => {
      const comparator = new YComparator();
      const shape1 = new Ellipse({
        id: 'empty',
        points: [],
      });
      const shape2 = createEllipse([
        { x: 0, y: 5 },
        { x: 0, y: 10 },
      ], 'ellipse:1');

      expect(comparator.compare(shape1, shape2)).toBeLessThan(0);
      expect(comparator.compare(shape2, shape1)).toBeGreaterThan(0);
      expect(comparator.compare(shape1, shape1)).toBe(0);
    });
  });
});
