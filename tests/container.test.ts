import { describe, expect, it } from 'vitest';
import { Container } from '../src/index';

describe('Container', () => {
  it('resolves values, singletons, and transients distinctly', () => {
    const c = new Container();
    c.registerValue('config', { port: 3000 });
    c.registerSingleton('db', () => ({ id: 'db-1' }));
    c.registerTransient('req', () => ({}));
    expect(c.resolve<{ port: number }>('config').port).toBe(3000);
    expect(c.resolve('db')).toBe(c.resolve('db'));
    expect(c.resolve('req')).not.toBe(c.resolve('req'));
  });

  it('scopes share registrations but isolate singletons', () => {
    const c = new Container();
    c.registerSingleton('svc', () => ({}));
    const scope = c.createScope();
    expect(scope.resolve('svc')).not.toBe(c.resolve('svc'));
    expect(scope.has('svc')).toBe(true);
  });

  it('detects cycles and missing tokens; mocks replace services', () => {
    const c = new Container();
    c.registerTransient('a', (cont) => cont.resolve('b'));
    c.registerTransient('b', (cont) => cont.resolve('a'));
    expect(() => c.resolve('a')).toThrow(/circular/);
    expect(() => c.resolve('missing')).toThrow(/no registration/);
    c.registerMock('a', 'fake');
    expect(c.resolve('a')).toBe('fake');
  });
});
