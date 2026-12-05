import { Request, Response, NextFunction } from 'express';
import {
  validateRegistration,
  validateLogin,
  validateUserUpdate,
  validatePasswordChange,
  validateIdParam,
  validatePagination
} from '../../middleware/validation.middleware';

describe('Validation Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      body: {},
      params: {},
      query: {}
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    nextFunction = jest.fn();
  });

  describe('validateRegistration', () => {
    it('should pass with valid registration data', () => {
      mockRequest.body = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'SecurePass123!',
        fullName: 'Test User',
        role: 'user'
      };

      validateRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should reject missing required fields', () => {
      mockRequest.body = {
        username: 'testuser'
      };

      validateRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject invalid email', () => {
      mockRequest.body = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'SecurePass123!',
        role: 'user'
      };

      validateRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should reject weak password', () => {
      mockRequest.body = {
        username: 'testuser',
        email: 'test@example.com',
        password: '123',
        role: 'user'
      };

      validateRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });

  describe('validateLogin', () => {
    it('should pass with valid login data', () => {
      mockRequest.body = {
        email: 'test@example.com',
        password: 'Password123!'
      };

      validateLogin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should reject missing email', () => {
      mockRequest.body = {
        password: 'Password123!'
      };

      validateLogin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should reject missing password', () => {
      mockRequest.body = {
        email: 'test@example.com'
      };

      validateLogin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });

  describe('validateIdParam', () => {
    it('should pass with valid numeric ID', () => {
      mockRequest.params = { id: '123' };

      validateIdParam(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
    });

    it('should reject non-numeric ID', () => {
      mockRequest.params = { id: 'abc' };

      validateIdParam(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should reject negative ID', () => {
      mockRequest.params = { id: '-5' };

      validateIdParam(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });

  describe('validatePagination', () => {
    it('should pass with valid pagination params', () => {
      mockRequest.query = {
        page: '1',
        limit: '20'
      };

      validatePagination(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
    });

    it('should use defaults for missing params', () => {
      mockRequest.query = {};

      validatePagination(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
    });

    it('should reject invalid page number', () => {
      mockRequest.query = {
        page: '0',
        limit: '20'
      };

      validatePagination(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should reject excessive limit', () => {
      mockRequest.query = {
        page: '1',
        limit: '1000'
      };

      validatePagination(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });
  });
});

