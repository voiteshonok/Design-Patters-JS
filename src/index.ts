import CubeCalculator from './domain/calculators/CubeCalculator.js';
import EllipseCalculator from './domain/calculators/EllipseCalculator.js';
import { Ellipse } from './domain/entities/Ellipse.js';
import { Cube } from './domain/entities/Cube.js';
import { Point } from './domain/entities/Point.js';
import FileReaderService from './domain/services/FileReaderService.js';
// eslint-disable-next-line import/no-named-as-default
import ShapeRepository, { IdComparator } from './domain/repositories/ShapeRepository.js';
import Warehouse from './domain/services/Warehouse.js';
import Logger from './infrastructure/Logger.js';

export type EllipseMetrics = {
  id: string;
  area: number;
  perimeter: number;
  isCircle: boolean;
};

export type CubeMetrics = {
  id: string;
  surfaceArea: number;
  volume: number;
  touchesCoordinatePlane: boolean;
  volumeSplitAlongXY: [number, number] | null;
};

export type GeometryMetrics = {
  ellipses: EllipseMetrics[];
  cubes: CubeMetrics[];
};

const DATA_FILENAMES = {
  ellipses: 'ellipses.txt',
  cubes: 'cubes.txt',
} as const;

const computeEllipseMetrics = (ellipse: Ellipse): EllipseMetrics => ({
  id: ellipse.id,
  area: EllipseCalculator.calculateArea(ellipse),
  perimeter: EllipseCalculator.calculatePerimeter(ellipse),
  isCircle: EllipseCalculator.isCircle(ellipse),
});

const computeCubeMetrics = (cube: Cube): CubeMetrics => {
  let volumeSplitAlongXY: [number, number] | null = null;
  try {
    volumeSplitAlongXY = CubeCalculator.calculateVolumeRatioByPlane(cube, 'xy');
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown error.';
    Logger.warn(`Unable to compute XY plane volume split for cube "${cube.id}": ${reason}`);
  }

  return {
    id: cube.id,
    surfaceArea: CubeCalculator.calculateSurfaceArea(cube),
    volume: CubeCalculator.calculateVolume(cube),
    touchesCoordinatePlane: CubeCalculator.liesOnCoordinatePlane(cube),
    volumeSplitAlongXY,
  };
};

const shapeRepository = new ShapeRepository();
const warehouse = Warehouse.getInstance();

const ellipses = FileReaderService.readEllipsesFromFile(DATA_FILENAMES.ellipses);
const cubes = FileReaderService.readCubesFromFile(DATA_FILENAMES.cubes);

ellipses.forEach((ellipse) => {
  shapeRepository.addShape(ellipse);
  ellipse.addObserver(warehouse);
  warehouse.recalculate(ellipse);
});

cubes.forEach((cube) => {
  shapeRepository.addShape(cube);
  cube.addObserver(warehouse);
  warehouse.recalculate(cube);
});

// Sort shapes by ID
shapeRepository.sort(new IdComparator());

const repositoryEllipses = shapeRepository.getEllipses();
const repositoryCubes = shapeRepository.getCubes();

Logger.info(JSON.stringify({
  ellipses: repositoryEllipses.map(computeEllipseMetrics),
  cubes: repositoryCubes.map(computeCubeMetrics),
}, null, 2));

// Print sorted shapes by different criteria
Logger.info('=== Sorted by ID ===');
shapeRepository.sort(new IdComparator());
const sortedById = shapeRepository.getAllShapes().map((shape) => {
  const firstPoint = shape.points[0];
  return {
    id: shape.id,
    type: shape instanceof Ellipse ? 'ellipse' : 'cube',
    firstPoint: firstPoint ? { x: firstPoint.x, y: firstPoint.y, z: firstPoint.z } : null,
  };
});
Logger.info(JSON.stringify(sortedById, null, 2));

Logger.info('=== Demonstrating Observer Pattern ===');
const ellipseToUpdate = repositoryEllipses[0];
if (ellipseToUpdate) {
  const oldFirstPoint = ellipseToUpdate.points[0];

  if (oldFirstPoint) {
    Logger.info(`Before update - Ellipse "${ellipseToUpdate.id}":`);
    Logger.info(`  First point: (${oldFirstPoint.x}, ${oldFirstPoint.y}, ${oldFirstPoint.z})`);
    const metricsBefore = warehouse.getMetrics(ellipseToUpdate.id);
    Logger.info(`  Warehouse metrics: ${JSON.stringify(metricsBefore, null, 2)}`);

    // Update first point
    const newFirstPoint = new Point({
      x: oldFirstPoint.x + 5,
      y: oldFirstPoint.y + 3,
      z: oldFirstPoint.z,
    });
    ellipseToUpdate.updateFirstPoint(newFirstPoint);

    Logger.info(`After update - Ellipse "${ellipseToUpdate.id}":`);
    Logger.info(`  First point: (${newFirstPoint.x}, ${newFirstPoint.y}, ${newFirstPoint.z})`);
    const metricsAfter = warehouse.getMetrics(ellipseToUpdate.id);
    const metricsAfterStr = JSON.stringify(metricsAfter, null, 2);
    Logger.info(`  Warehouse metrics (automatically recalculated): ${metricsAfterStr}`);
  }
}

// Print all warehouse metrics
Logger.info('=== All Warehouse Metrics ===');
const allMetrics = warehouse.getAllMetrics();
Logger.info(JSON.stringify(allMetrics, null, 2));
