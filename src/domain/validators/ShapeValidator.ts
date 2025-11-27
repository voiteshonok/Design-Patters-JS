import { Shape } from '../entities/Shape.js';

export interface ShapeValidator<TShape extends Shape = Shape> {
  validate(shape: TShape): void;
}
