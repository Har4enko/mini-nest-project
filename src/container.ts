import "reflect-metadata";

import { INJECTABLE_METADATA, Scope } from "./decorators/injectable.js";

import { INJECT_METADATA, InjectionToken } from "./decorators/inject.js";

type Constructor<T = unknown> = new (...args: any[]) => T;

export type Token<T = unknown> = Constructor<T> | InjectionToken;

type ValueProvider<T> = {
  useValue: T;
};

type ClassProvider<T> = {
  useClass: Constructor<T>;
  scope?: Scope;
};

type Provider<T> = ValueProvider<T> | ClassProvider<T>;

type RegisteredProvider<T = unknown> = {
  provider: Provider<T>;
  instance?: T;
};

export class Container {
  private readonly providers = new Map<Token, RegisteredProvider>();

  register<T>(token: Token<T>, provider: Provider<T>): void {
    this.providers.set(token, {
      provider,
    });
  }

  resolve<T>(token: Token<T>): T {
    return this.resolveInternal(token, []);
  }

  private resolveInternal<T>(token: Token<T>, path: Token[]): T {
    const current = this.getTokenName(token);

    if (path.includes(token)) {
      const cycle = [...path, token]
        .map((item) => this.getTokenName(item))
        .join(" -> ");

      throw new Error(`Circular dependency detected: ${cycle}`);
    }

    const nextPath = [...path, token];

    const registered = this.providers.get(token);

    if (registered) {
      return this.resolveRegistered(token, registered, nextPath) as T;
    }

    if (typeof token !== "function") {
      throw new Error(`No provider registered for token ${current}`);
    }

    return this.instantiate(token, nextPath);
  }

  private resolveRegistered(
    token: Token,
    registered: RegisteredProvider,
    path: Token[],
  ): unknown {
    const { provider } = registered;

    if ("useValue" in provider) {
      return provider.useValue;
    }

    const scope = provider.scope ?? "singleton";

    if (scope === "singleton" && registered.instance) {
      return registered.instance;
    }

    const instance = this.instantiate(provider.useClass, path);

    if (scope === "singleton") {
      registered.instance = instance;
    }

    return instance;
  }

  private instantiate<T>(target: Constructor<T>, path: Token[]): T {
    const metadata = Reflect.getMetadata(INJECTABLE_METADATA, target);

    if (!metadata) {
      throw new Error(`${target.name} is not marked with @Injectable()`);
    }

    const paramTypes = Reflect.getMetadata("design:paramtypes", target) ?? [];

    const injectTokens =
      Reflect.getMetadata(INJECT_METADATA, target) ??
      new Map<number, InjectionToken>();

    const dependencies = paramTypes.map((paramType: Token, index: number) => {
      const token = injectTokens.get(index) ?? paramType;

      return this.resolveInternal(token, path);
    });

    const instance = new target(...dependencies);

    if (metadata.scope === "singleton") {
      const existing = this.providers.get(target);

      if (!existing) {
        this.providers.set(target, {
          provider: {
            useClass: target,
            scope: "singleton",
          },
          instance,
        });
      }
    }

    return instance;
  }

  private getTokenName(token: Token): string {
    if (typeof token === "function") {
      return token.name;
    }

    if (typeof token === "symbol") {
      return token.description
        ? `Symbol(${token.description})`
        : token.toString();
    }

    return token;
  }
}
