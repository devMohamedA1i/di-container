export type Factory<T> = (container: Container) => T;

export type Registration<T> =
  | { kind: 'value'; value: T }
  | { kind: 'singleton'; factory: Factory<T> }
  | { kind: 'transient'; factory: Factory<T> };

export class Container {
  private registrations = new Map<string, Registration<unknown>>();
  private singletons = new Map<string, unknown>();
  private resolving = new Set<string>();

  registerValue<T>(token: string, value: T): this {
    this.registrations.set(token, { kind: 'value', value });
    this.singletons.delete(token);
    return this;
  }

  registerSingleton<T>(token: string, factory: Factory<T>): this {
    this.registrations.set(token, { kind: 'singleton', factory: factory as Factory<unknown> });
    this.singletons.delete(token);
    return this;
  }

  registerTransient<T>(token: string, factory: Factory<T>): this {
    this.registrations.set(token, { kind: 'transient', factory: factory as Factory<unknown> });
    return this;
  }

  registerMock<T>(token: string, value: T): this {
    return this.registerValue(token, value);
  }

  has(token: string): boolean {
    return this.registrations.has(token);
  }

  createScope(): Container {
    const scope = new Container();
    scope.registrations = new Map(this.registrations);
    scope.singletons = new Map();
    return scope;
  }

  resolve<T>(token: string): T {
    const registration = this.registrations.get(token);
    if (!registration) throw new Error(`no registration for token: ${token}`);
    if (registration.kind === 'value') return registration.value as T;
    if (registration.kind === 'singleton' && this.singletons.has(token)) {
      return this.singletons.get(token) as T;
    }
    if (this.resolving.has(token)) {
      throw new Error(`circular dependency detected: ${[...this.resolving, token].join(' -> ')}`);
    }
    this.resolving.add(token);
    try {
      const instance = (registration.factory as Factory<T>)(this);
      if (registration.kind === 'singleton') this.singletons.set(token, instance);
      return instance;
    } finally {
      this.resolving.delete(token);
    }
  }

  reset(): void {
    this.singletons.clear();
  }
}
