export class HttpException extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpException';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}