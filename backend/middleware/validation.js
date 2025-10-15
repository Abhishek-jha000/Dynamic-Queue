const { body } = require('express-validator');

// User validation rules
const validateUserRegistration = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  
  body('role')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('Role must be either user or admin')
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Queue validation rules
const validateJoinQueue = [
  body('serviceType')
    .isIn(['general', 'priority', 'express'])
    .withMessage('Service type must be general, priority, or express')
];

// Counter validation rules
const validateCreateCounter = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Counter name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Counter name must be between 2 and 50 characters'),
  
  body('serviceTypes')
    .isArray({ min: 1 })
    .withMessage('At least one service type is required')
    .custom((serviceTypes) => {
      const validTypes = ['general', 'priority', 'express'];
      const invalidTypes = serviceTypes.filter(type => !validTypes.includes(type));
      if (invalidTypes.length > 0) {
        throw new Error(`Invalid service types: ${invalidTypes.join(', ')}`);
      }
      return true;
    })
];

const validateUpdateCounter = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Counter name must be between 2 and 50 characters'),
  
  body('serviceTypes')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one service type is required')
    .custom((serviceTypes) => {
      const validTypes = ['general', 'priority', 'express'];
      const invalidTypes = serviceTypes.filter(type => !validTypes.includes(type));
      if (invalidTypes.length > 0) {
        throw new Error(`Invalid service types: ${invalidTypes.join(', ')}`);
      }
      return true;
    }),
  
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value')
];

const validateCallNextToken = [
  body('counterId')
    .isMongoId()
    .withMessage('Please provide a valid counter ID')
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateJoinQueue,
  validateCreateCounter,
  validateUpdateCounter,
  validateCallNextToken
};
