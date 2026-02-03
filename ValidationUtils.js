/**
 * Validation Utilities
 * Common validation functions
 */

export class ValidationUtils {
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isValidISBN(isbn) {
    // Remove hyphens and spaces
    const cleanISBN = isbn.replace(/[-\s]/g, '');
    
    // Check ISBN-10
    if (cleanISBN.length === 10) {
      return this.validateISBN10(cleanISBN);
    }
    
    // Check ISBN-13
    if (cleanISBN.length === 13) {
      return this.validateISBN13(cleanISBN);
    }
    
    return false;
  }

  static validateISBN10(isbn) {
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      const digit = parseInt(isbn[i]);
      if (isNaN(digit)) return false;
      sum += digit * (10 - i);
    }
    
    const lastChar = isbn[9].toUpperCase();
    sum += lastChar === 'X' ? 10 : parseInt(lastChar);
    
    return sum % 11 === 0;
  }

  static validateISBN13(isbn) {
    let sum = 0;
    for (let i = 0; i < 13; i++) {
      const digit = parseInt(isbn[i]);
      if (isNaN(digit)) return false;
      sum += digit * (i % 2 === 0 ? 1 : 3);
    }
    
    return sum % 10 === 0;
  }

  static isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
  }

  static isNonNegativeInteger(value) {
    return Number.isInteger(value) && value >= 0;
  }

  static isValidYear(year) {
    const currentYear = new Date().getFullYear();
    return this.isPositiveInteger(year) && year >= 1000 && year <= currentYear + 1;
  }

  static isEmpty(value) {
    return value === null || 
           value === undefined || 
           (typeof value === 'string' && value.trim() === '') ||
           (Array.isArray(value) && value.length === 0);
  }

  static isString(value) {
    return typeof value === 'string';
  }

  static hasMinLength(value, minLength) {
    return this.isString(value) && value.length >= minLength;
  }

  static hasMaxLength(value, maxLength) {
    return this.isString(value) && value.length <= maxLength;
  }
}
