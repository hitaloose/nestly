import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ConflictError, DomainError, NotFoundError } from '../domain/domain-error';

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter<DomainError> {
  catch(error: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(statusFor(error)).json({ error: error.name, message: error.message });
  }
}

function statusFor(error: DomainError): HttpStatus {
  if (error instanceof NotFoundError) {
    return HttpStatus.NOT_FOUND;
  }
  if (error instanceof ConflictError) {
    return HttpStatus.CONFLICT;
  }
  return HttpStatus.UNPROCESSABLE_ENTITY;
}
