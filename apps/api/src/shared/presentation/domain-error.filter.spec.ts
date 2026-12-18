import { ArgumentsHost } from '@nestjs/common';
import { ConflictError, DomainError, NotFoundError } from '../domain/domain-error';
import { DomainErrorFilter } from './domain-error.filter';

class ThingNotFoundError extends NotFoundError {
  constructor() {
    super('Thing not found');
  }
}

class ThingAlreadyExistsError extends ConflictError {
  constructor() {
    super('Thing already exists');
  }
}

class ThingIsInvalidError extends DomainError {
  constructor() {
    super('Thing is invalid');
  }
}

function createResponseSpy() {
  const response = { status: jest.fn(), json: jest.fn() };
  response.status.mockReturnValue(response);
  const host = {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ArgumentsHost;
  return { response, host };
}

describe('DomainErrorFilter', () => {
  it.each([
    { error: new ThingNotFoundError(), status: 404 },
    { error: new ThingAlreadyExistsError(), status: 409 },
    { error: new ThingIsInvalidError(), status: 422 },
  ])('translates $error.name to HTTP $status', ({ error, status }) => {
    const { response, host } = createResponseSpy();

    new DomainErrorFilter().catch(error, host);

    expect(response.status).toHaveBeenCalledWith(status);
    expect(response.json).toHaveBeenCalledWith({ error: error.name, message: error.message });
  });
});
