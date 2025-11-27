export class ApplicationError extends Error {
  public readonly name: string;

  constructor(message: string) {
    super(message);
    this.name = 'ApplicationError';
  }
}
export default ApplicationError;
