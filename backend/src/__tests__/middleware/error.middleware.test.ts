import { Request, Response, NextFunction } from 'express';
import { errorHandler, notFoundHandler, AppError, asyncHandler } from '../../middleware/error.middleware';

describe('Error Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    nextFunction = jest.fn();
    process.env.NODE_ENV = 'test';
  });

  describe('AppError', () => {
    it('should create AppError with correct properties', () => {
      const error = new AppError('Test error', 400);
      
      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
      expect(error.isOperational).toBe(true);
      expect(error.name).toBe('Error');
    });
  });

  describe('asyncHandler', () => {
    it('should call next with error if promise rejects', async () => {
      const mockError = new Error('Async error');
      const asyncFn = jest.fn().mockRejectedValue(mockError);
      
      const handler = asyncHandler(asyncFn);
      await handler(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalledWith(mockError);
    });

    it('should not call next if promise resolves', async () => {
      const asyncFn = jest.fn().mockResolvedValue(undefined);
      
      const handler = asyncHandler(asyncFn);
      await handler(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).not.toHaveBeenCalled();
    });
  });

  describe('errorHandler', () => {
    it('should handle AppError correctly', () => {
      const error = new AppError('Test operational error', 400);
      
      errorHandler(error, mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: 'Test operational error'
      });
    });

    it('should handle generic errors as 500', () => {
      const error = new Error('Generic error');
      
      errorHandler(error, mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: 'Generic error' // Middleware returns actual error message
      });
    });

    it('should include stack trace in development', () => {
      process.env.NODE_ENV = 'development';
      const error = new Error('Dev error');
      
      errorHandler(error, mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Dev error', // Middleware returns actual error message
          stack: expect.any(String)
        })
      );
    });

    it('should not include stack trace in production', () => {
      process.env.NODE_ENV = 'production';
      const error = new Error('Prod error');
      
      errorHandler(error, mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: 'Prod error' // Middleware returns actual error message
      });
    });
  });

  describe('notFoundHandler', () => {
    it('should return 404 with correct message', () => {
      mockRequest.originalUrl = '/api/nonexistent';
      
      notFoundHandler(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: 'Route /api/nonexistent not found' // Match actual middleware format
      });
    });
  });
});

