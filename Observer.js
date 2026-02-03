/**
 * Observer Pattern
 * Allows components to subscribe to library events
 */
export class LibraryEventEmitter {
  constructor() {
    this.events = new Map();
  }

  on(eventName, callback) {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, []);
    }
    this.events.get(eventName).push(callback);
    
    // Return unsubscribe function
    return () => this.off(eventName, callback);
  }

  off(eventName, callback) {
    if (!this.events.has(eventName)) {
      return;
    }
    const callbacks = this.events.get(eventName);
    const index = callbacks.indexOf(callback);
    if (index !== -1) {
      callbacks.splice(index, 1);
    }
  }

  emit(eventName, data) {
    if (!this.events.has(eventName)) {
      return;
    }
    const callbacks = this.events.get(eventName);
    callbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event handler for ${eventName}:`, error);
      }
    });
  }

  once(eventName, callback) {
    const onceWrapper = (data) => {
      callback(data);
      this.off(eventName, onceWrapper);
    };
    this.on(eventName, onceWrapper);
  }

  removeAllListeners(eventName) {
    if (eventName) {
      this.events.delete(eventName);
    } else {
      this.events.clear();
    }
  }

  listenerCount(eventName) {
    return this.events.has(eventName) ? this.events.get(eventName).length : 0;
  }
}

// Event types constants
export const LIBRARY_EVENTS = {
  BOOK_BORROWED: 'book:borrowed',
  BOOK_RETURNED: 'book:returned',
  BOOK_ADDED: 'book:added',
  BOOK_REMOVED: 'book:removed',
  MEMBER_REGISTERED: 'member:registered',
  MEMBER_REMOVED: 'member:removed',
  BOOK_OVERDUE: 'book:overdue'
};
