export class DemoLimitError extends Error {
  constructor() {
    super('Google Maps quota reached');
    this.name = 'DemoLimitError';
  }
}
