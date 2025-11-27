export type PointProps = {
  x: number;
  y: number;
  z?: number;
};

export class Point {
  public readonly x: number;

  public readonly y: number;

  public readonly z: number;

  constructor({ x, y, z = 0 }: PointProps) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
}
