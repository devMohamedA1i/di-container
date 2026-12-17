# sdk-di-container

Lightweight typed dependency-injection container with value/singleton/transient lifetimes, scopes, mocks, and cycle detection. A TypeScript package for TypeScript SDK primitives, auth, telemetry, and developer tooling that runs locally, with a test suite designed to pass completely offline.

## Problem

Manual wiring tangles construction order and testing. This container resolves tokens by lifetime policy, isolates scope state, and fails loudly on cycles.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { Container } from './src/index';
const c = new Container();
c.registerSingleton('db', () => connect());
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Registrations store factories by string token. Singletons cache per container (scopes get fresh caches sharing registrations); transients rebuild; resolution tracks the in-progress stack to detect cycles.

## Usage

```ts
const db = c.resolve('db');
const scoped = c.createScope();
```

## License

Apache-2.0. See [LICENSE](LICENSE).
