/**
 * Repository Pattern
 * Abstract data storage interface
 */

// Base repository interface
export class Repository {
  constructor() {
    if (this.constructor === Repository) {
      throw new Error('Repository is an abstract class and cannot be instantiated');
    }
  }

  async findById(id) {
    throw new Error('findById() must be implemented');
  }

  async findAll() {
    throw new Error('findAll() must be implemented');
  }

  async save(entity) {
    throw new Error('save() must be implemented');
  }

  async update(id, entity) {
    throw new Error('update() must be implemented');
  }

  async delete(id) {
    throw new Error('delete() must be implemented');
  }

  async exists(id) {
    throw new Error('exists() must be implemented');
  }
}

// In-memory implementation
export class InMemoryRepository extends Repository {
  constructor() {
    super();
    this.storage = new Map();
  }

  async findById(id) {
    return this.storage.get(id) || null;
  }

  async findAll() {
    return Array.from(this.storage.values());
  }

  async save(entity) {
    if (!entity.id) {
      throw new Error('Entity must have an id');
    }
    this.storage.set(entity.id, entity);
    return entity;
  }

  async update(id, entity) {
    if (!this.storage.has(id)) {
      throw new Error(`Entity with id ${id} not found`);
    }
    // Complete replacement with the new entity data
    const updated = { ...entity, id };
    this.storage.set(id, updated);
    return updated;
  }

  async delete(id) {
    if (!this.storage.has(id)) {
      throw new Error(`Entity with id ${id} not found`);
    }
    const entity = this.storage.get(id);
    this.storage.delete(id);
    return entity;
  }

  async exists(id) {
    return this.storage.has(id);
  }

  async findBy(predicate) {
    const all = await this.findAll();
    return all.filter(predicate);
  }

  async count() {
    return this.storage.size;
  }

  async clear() {
    this.storage.clear();
  }
}
