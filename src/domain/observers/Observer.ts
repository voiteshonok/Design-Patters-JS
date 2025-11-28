import type { Shape } from '../entities/Shape.js';

export interface Observer {
  update(shape: Shape): void;
}

export default Observer;
