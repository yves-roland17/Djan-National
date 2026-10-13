import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Erreur interne du serveur';
    const rawMessage =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : 'message' in exceptionResponse
          ? exceptionResponse.message
          : exceptionResponse;
    const message =
      typeof rawMessage === 'string' || Array.isArray(rawMessage)
        ? rawMessage
        : JSON.stringify(rawMessage);

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
