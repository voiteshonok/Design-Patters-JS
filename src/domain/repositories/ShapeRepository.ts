/* eslint-disable max-classes-per-file */
import { Shape } from '../entities/Shape.js';
import { Ellipse } from '../entities/Ellipse.js';
import { Cube } from '../entities/Cube.js';
import CubeCalculator from '../calculators/CubeCalculator.js';
import EllipseCalculator from '../calculators/EllipseCalculator.js';
import { DuplicateShapeIdException } from '../../errors/DuplicateShapeIdException.js';
import { ShapeNotFoundException } from '../../errors/ShapeNotFoundException.js';

export interface Comparator<T> {
  compare(a: T, b: T): number;
}

export class ShapeRepository {
  private shapes: Shape[] = [];

  private readonly cubeCalculator = CubeCalculator;

  private readonly ellipseCalculator = EllipseCalculator;

  addShape(shape: Shape): void {
    if (this.shapes.some((s) => s.id === shape.id)) {
      throw new DuplicateShapeIdException(`Shape with id "${shape.id}" already exists in the repository.`);
    }
    this.shapes.push(shape);
  }

  removeShape(id: string): void {
    const index = this.shapes.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new ShapeNotFoundException(`Shape with id "${id}" not found in the repository.`);
    }
    this.shapes.splice(index, 1);
  }

  getAllShapes(): Shape[] {
    return [...this.shapes];
  }

  getShapeById(id: string): Shape | undefined {
    return this.shapes.find((s) => s.id === id);
  }

  getEllipses(): Ellipse[] {
    return this.shapes.filter((s) => s instanceof Ellipse) as Ellipse[];
  }

  getCubes(): Cube[] {
    return this.shapes.filter((s) => s instanceof Cube) as Cube[];
  }

  filterByVolumeOrAreaRange(min: number, max: number): Shape[] {
    return this.shapes.filter((shape) => {
      if (shape instanceof Cube) {
        const volume = this.cubeCalculator.calculateVolume(shape);
        return volume >= min && volume <= max;
      }
      if (shape instanceof Ellipse) {
        const area = this.ellipseCalculator.calculateArea(shape);
        return area >= min && area <= max;
      }
      return false;
    });
  }

  filterByDistanceToOriginRange(min: number, max: number): Shape[] {
    return this.shapes.filter((shape) => {
      if (shape instanceof Cube) {
        const distance = this.cubeCalculator.calculateMinDistanceToOrigin(shape);
        return distance >= min && distance <= max;
      }
      if (shape instanceof Ellipse) {
        const distance = this.ellipseCalculator.calculateDistanceToOrigin(shape);
        return distance >= min && distance <= max;
      }
      return false;
    });
  }

  sort(comparator: Comparator<Shape>): void {
    this.shapes.sort((a, b) => comparator.compare(a, b));
  }
}

export default ShapeRepository;

export class IdComparator implements Comparator<Shape> {
  /* eslint-disable class-methods-use-this */
  compare(a: Shape, b: Shape): number {
    return a.id.localeCompare(b.id);
  }
}

export class XComparator implements Comparator<Shape> {
  /* eslint-disable class-methods-use-this */
  compare(a: Shape, b: Shape): number {
    const aFirstPoint = a.points[0];
    const bFirstPoint = b.points[0];

    if (!aFirstPoint && !bFirstPoint) {
      return 0;
    }
    if (!aFirstPoint) {
      return -1;
    }
    if (!bFirstPoint) {
      return 1;
    }
    return aFirstPoint.x - bFirstPoint.x;
  }
}

export class YComparator implements Comparator<Shape> {
  /* eslint-disable class-methods-use-this */
  compare(a: Shape, b: Shape): number {
    const aFirstPoint = a.points[0];
    const bFirstPoint = b.points[0];

    if (!aFirstPoint && !bFirstPoint) {
      return 0;
    }
    if (!aFirstPoint) {
      return -1;
    }
    if (!bFirstPoint) {
      return 1;
    }
    return aFirstPoint.y - bFirstPoint.y;
  }
}
