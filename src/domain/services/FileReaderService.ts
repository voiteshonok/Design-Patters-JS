import { existsSync, readFileSync } from 'node:fs';
import { normalize, resolve, sep } from 'node:path';

import { Ellipse } from '../entities/Ellipse.js';
import { Cube } from '../entities/Cube.js';
import { Point } from '../entities/Point.js';
import { ShapeFactory } from '../factories/ShapeFactory.js';
import type { ShapeFactoryOptions } from '../factories/ShapeFactory.js';
import { ShapeFactoryError } from '../../errors/ShapeFactoryError.js';
import FileReadException from '../../errors/FileReadException.js';
import InvalidPointFormatException from '../../errors/InvalidPointFormatException.js';
import InvalidShapeDefinitionException from '../../errors/InvalidShapeDefinitionException.js';
import InvalidCubeDefinitionException from '../../errors/InvalidCubeDefinitionException.js';
import Logger from '../../infrastructure/Logger.js';

type SeedRecord = {
  lineNumber: number;
  options: ShapeFactoryOptions;
};

type PointCoordinates3D = {
  x: number;
  y: number;
  z: number;
};

class FileReaderService {
  private static readonly DATA_DIR = resolve(process.cwd(), 'data');

  private static readonly DATA_DIR_PREFIX = `${normalize(FileReaderService.DATA_DIR)}${sep}`;

  private static readonly LINE_BREAK_REGEX = /\r?\n/u;

  private static resolveFilePath(filename: string): string {
    const filePath = normalize(resolve(FileReaderService.DATA_DIR, filename));

    if (!filePath.startsWith(FileReaderService.DATA_DIR_PREFIX)) {
      throw new FileReadException('Access to files outside the data directory is prohibited.');
    }

    return filePath;
  }

  private static readLines(filename: string): string[] {
    const filePath = FileReaderService.resolveFilePath(filename);

    if (!existsSync(filePath)) {
      throw new FileReadException(`File not found: ${filename}`);
    }

    const content = readFileSync(filePath, 'utf-8');
    return content.split(FileReaderService.LINE_BREAK_REGEX);
  }

  private static parsePoint2D(raw: string): Point {
    const components = FileReaderService.splitCoordinates(raw, 2);
    const [xRaw, yRaw] = components as [string, string];
    const x = Number(xRaw);
    const y = Number(yRaw);

    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      throw new InvalidPointFormatException('Point coordinates must be finite numbers.');
    }

    return new Point({ x, y });
  }

  private static parsePoint3D(raw: string): PointCoordinates3D {
    const components = FileReaderService.splitCoordinates(raw, 3);
    const [xRaw, yRaw, zRaw] = components as [string, string, string];
    const x = Number(xRaw);
    const y = Number(yRaw);
    const z = Number(zRaw);

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
      throw new InvalidPointFormatException('Point coordinates must be finite numbers.');
    }

    return { x, y, z };
  }

  private static splitCoordinates(raw: string, expectedLength: number): string[] {
    const components = raw
      .split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    if (components.length !== expectedLength) {
      const description = FileReaderService.describeCoordinateCount(expectedLength);
      throw new InvalidPointFormatException(`Point must include exactly ${description} coordinates.`);
    }

    return components;
  }

  private static describeCoordinateCount(expectedLength: number): string {
    switch (expectedLength) {
      case 2:
        return 'two';
      case 3:
        return 'three';
      default:
        return `${expectedLength}`;
    }
  }

  private static parseEllipseSeed(line: string): ShapeFactoryOptions | null {
    const trimmed = line.trim();

    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      return null;
    }

    const segments = trimmed.split(';').map((segment) => segment.trim());

    if (segments.length !== 3) {
      throw new InvalidShapeDefinitionException('Line must contain an identifier and two point definitions.');
    }

    if (segments.some((segment) => segment.length === 0)) {
      throw new InvalidShapeDefinitionException('Line contains empty identifier or point definition.');
    }

    const [id, firstPointRaw, secondPointRaw] = segments as [string, string, string];
    const firstPoint = FileReaderService.parsePoint2D(firstPointRaw);
    const secondPoint = FileReaderService.parsePoint2D(secondPointRaw);

    return {
      type: 'ellipse',
      props: {
        id,
        points: [firstPoint, secondPoint],
      },
    };
  }

  private static createCubePoints(first: PointCoordinates3D, second: PointCoordinates3D): Point[] {
    const minX = Math.min(first.x, second.x);
    const maxX = Math.max(first.x, second.x);
    const minY = Math.min(first.y, second.y);
    const maxY = Math.max(first.y, second.y);
    const minZ = Math.min(first.z, second.z);
    const maxZ = Math.max(first.z, second.z);

    if (minX === maxX || minY === maxY || minZ === maxZ) {
      throw new InvalidCubeDefinitionException('Cube vertices must span positive lengths in all dimensions.');
    }

    const edgeX = maxX - minX;
    const edgeY = maxY - minY;
    const edgeZ = maxZ - minZ;

    const minEdge = Math.min(edgeX, edgeY, edgeZ);
    const maxEdge = Math.max(edgeX, edgeY, edgeZ);

    if (Math.abs(maxEdge - minEdge) > Number.EPSILON) {
      throw new InvalidCubeDefinitionException('All cube edges must be of equal length.');
    }

    const corners: Point[] = [];
    [minX, maxX].forEach((x) => {
      [minY, maxY].forEach((y) => {
        [minZ, maxZ].forEach((z) => {
          corners.push(new Point({ x, y, z }));
        });
      });
    });

    return corners;
  }

  private static parseCubeSeed(line: string): ShapeFactoryOptions | null {
    const trimmed = line.trim();

    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      return null;
    }

    const segments = trimmed.split(';').map((segment) => segment.trim());

    if (segments.length !== 3) {
      throw new InvalidShapeDefinitionException('Line must contain an identifier and two cube vertex definitions.');
    }

    if (segments.some((segment) => segment.length === 0)) {
      throw new InvalidShapeDefinitionException('Line contains empty identifier or point definition.');
    }

    const [id, firstPointRaw, secondPointRaw] = segments as [string, string, string];
    const first = FileReaderService.parsePoint3D(firstPointRaw);
    const second = FileReaderService.parsePoint3D(secondPointRaw);
    const points = FileReaderService.createCubePoints(first, second);

    return {
      type: 'cube',
      props: {
        id,
        points,
      },
    };
  }

  private static readSeeds(
    filename: string,
    parser: (line: string) => ShapeFactoryOptions | null,
  ): SeedRecord[] {
    const lines = FileReaderService.readLines(filename);
    const seeds: SeedRecord[] = [];

    lines.forEach((line, index) => {
      try {
        const options = parser(line);
        if (options) {
          seeds.push({
            lineNumber: index + 1,
            options,
          });
        }
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown parsing error.';
        Logger.warn(`Skipping line ${index + 1}: ${reason}`);
      }
    });

    return seeds;
  }

  static readEllipseSeeds(filename: string): SeedRecord[] {
    return FileReaderService.readSeeds(filename, FileReaderService.parseEllipseSeed);
  }

  static readCubeSeeds(filename: string): SeedRecord[] {
    return FileReaderService.readSeeds(filename, FileReaderService.parseCubeSeed);
  }

  private static createEllipsesFromSeeds(filename: string, seeds: SeedRecord[]): Ellipse[] {
    const ellipses: Ellipse[] = [];

    seeds.forEach((seed) => {
      try {
        const shape = ShapeFactory.create(seed.options);

        if (!(shape instanceof Ellipse)) {
          throw new ShapeFactoryError('ShapeFactory returned an unexpected shape type.');
        }

        ellipses.push(shape);
        Logger.info(`Successfully created ellipse "${shape.id}" from line ${seed.lineNumber}.`);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown shape creation error.';
        Logger.warn(`Skipping line ${seed.lineNumber}: ${reason}`);
      }
    });

    Logger.info(`Successfully read ${ellipses.length} ellipse definitions from ${filename}.`);
    return ellipses;
  }

  private static createCubesFromSeeds(filename: string, seeds: SeedRecord[]): Cube[] {
    const cubes: Cube[] = [];

    seeds.forEach((seed) => {
      try {
        const shape = ShapeFactory.create(seed.options);

        if (!(shape instanceof Cube)) {
          throw new ShapeFactoryError('ShapeFactory returned an unexpected shape type.');
        }

        cubes.push(shape);
        Logger.info(`Successfully created cube "${shape.id}" from line ${seed.lineNumber}.`);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown shape creation error.';
        Logger.warn(`Skipping line ${seed.lineNumber}: ${reason}`);
      }
    });

    Logger.info(`Successfully read ${cubes.length} cube definitions from ${filename}.`);
    return cubes;
  }

  static readEllipsesFromFile(filename: string): Ellipse[] {
    const seeds = FileReaderService.readEllipseSeeds(filename);
    return FileReaderService.createEllipsesFromSeeds(filename, seeds);
  }

  static readCubesFromFile(filename: string): Cube[] {
    const seeds = FileReaderService.readCubeSeeds(filename);
    return FileReaderService.createCubesFromSeeds(filename, seeds);
  }
}

export default FileReaderService;
