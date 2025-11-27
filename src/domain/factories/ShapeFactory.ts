import { Shape } from '../entities/Shape.js';
import type { ShapeProps } from '../entities/Shape.js';
import { Ellipse } from '../entities/Ellipse.js';
import type { EllipseProps } from '../entities/Ellipse.js';
import { Cube } from '../entities/Cube.js';
import type { CubeProps } from '../entities/Cube.js';
import { ShapeFactoryError } from '../../errors/ShapeFactoryError.js';
import type { ShapeValidator } from '../validators/ShapeValidator.js';
import EllipseValidator from '../validators/EllipseValidator.js';
import CubeValidator from '../validators/CubeValidator.js';

export type ShapeType = 'ellipse' | 'cube';

export type ShapeFactoryOptions = {
  type: ShapeType;
  props: ShapeProps;
};

export class ShapeFactory {
  static create(options: ShapeFactoryOptions): Shape {
    try {
      ShapeFactory.assertShapeType(options.type);
      const shape = ShapeFactory.instantiateShape(options.props, options.type);
      ShapeFactory.resolveValidator(options.type).validate(shape);
      return shape;
    } catch (error) {
      if (error instanceof ShapeFactoryError) {
        throw error;
      }
      throw new ShapeFactoryError('Failed to create shape.');
    }
  }

  private static assertShapeType(type: ShapeType): void {
    const supportedTypes: ShapeType[] = ['ellipse', 'cube'];

    if (!supportedTypes.includes(type)) {
      throw new ShapeFactoryError(`Unsupported shape type "${type}".`);
    }
  }

  private static instantiateShape(props: ShapeProps, type: ShapeType): Shape {
    switch (type) {
      case 'ellipse':
        return new Ellipse(props as EllipseProps);
      case 'cube':
        return new Cube(props as CubeProps);
      default:
        throw new ShapeFactoryError(`Unsupported shape type "${type}".`);
    }
  }

  private static resolveValidator(type: ShapeType): ShapeValidator {
    switch (type) {
      case 'ellipse':
        return new EllipseValidator();
      case 'cube':
        return new CubeValidator();
      default:
        throw new ShapeFactoryError(`Unsupported shape type "${type}".`);
    }
  }
}
