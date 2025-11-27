import CubeCalculator from './domain/calculators/CubeCalculator.js';
import EllipseCalculator from './domain/calculators/EllipseCalculator.js';
import { Ellipse } from './domain/entities/Ellipse.js';
import { Cube } from './domain/entities/Cube.js';
import FileReaderService from './domain/services/FileReaderService.js';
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

const ellipses = FileReaderService.readEllipsesFromFile(DATA_FILENAMES.ellipses);
const cubes = FileReaderService.readCubesFromFile(DATA_FILENAMES.cubes);

Logger.info(JSON.stringify({
  ellipses: ellipses.map(computeEllipseMetrics),
  cubes: cubes.map(computeCubeMetrics),
}, null, 2));
