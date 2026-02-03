/**
 * ID Generator Utility
 * Generates unique IDs for library entities
 */

export class IDGenerator {
  constructor() {
    this.counters = new Map();
  }

  generate(prefix = 'ID') {
    if (!this.counters.has(prefix)) {
      this.counters.set(prefix, 0);
    }
    const count = this.counters.get(prefix) + 1;
    this.counters.set(prefix, count);
    return `${prefix}-${String(count).padStart(6, '0')}`;
  }

  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  reset(prefix) {
    if (prefix) {
      this.counters.set(prefix, 0);
    } else {
      this.counters.clear();
    }
  }
}

// Singleton instance
export const idGenerator = new IDGenerator();
