import { Observer } from '../observers/Observer.js';
import { Shape } from '../entities/Shape.js';
import { Ellipse } from '../entities/Ellipse.js';
import { Cube } from '../entities/Cube.js';
import EllipseCalculator from '../calculators/EllipseCalculator.js';
import CubeCalculator from '../calculators/CubeCalculator.js';
import Logger from '../../infrastructure/Logger.js';

type ShapeMetrics = {
  id: string;
  perimeter?: number;
  volume?: number;
  area?: number;
};

class Warehouse implements Observer {
  private static instance: Warehouse | null = null;

  private metrics: Map<string, ShapeMetrics> = new Map();

  private constructor() {
    // Private constructor for Singleton pattern
  }

  static getInstance(): Warehouse {
    if (Warehouse.instance === null) {
      Warehouse.instance = new Warehouse();
    }
    return Warehouse.instance;
  }

  update(shape: Shape): void {
    this.recalculate(shape);
  }

  recalculate(shape: Shape): void {
    try {
      if (shape instanceof Ellipse) {
        const area = EllipseCalculator.calculateArea(shape);
        const perimeter = EllipseCalculator.calculatePerimeter(shape);
        this.metrics.set(shape.id, {
          id: shape.id,
          area,
          perimeter,
        });
        Logger.info(`Warehouse: Recalculated metrics for ellipse "${shape.id}" - area: ${area.toFixed(2)}, perimeter: ${perimeter.toFixed(2)}`);
      } else if (shape instanceof Cube) {
        const volume = CubeCalculator.calculateVolume(shape);
        this.metrics.set(shape.id, {
          id: shape.id,
          volume,
        });
        Logger.info(`Warehouse: Recalculated metrics for cube "${shape.id}" - volume: ${volume.toFixed(2)}`);
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown error';
      Logger.warn(`Warehouse: Failed to recalculate metrics for shape "${shape.id}": ${reason}`);
    }
  }

  getMetrics(shapeId: string): ShapeMetrics | undefined {
    return this.metrics.get(shapeId);
  }

  getAllMetrics(): ShapeMetrics[] {
    return Array.from(this.metrics.values());
  }

  clear(): void {
    this.metrics.clear();
  }
}

export default Warehouse;
