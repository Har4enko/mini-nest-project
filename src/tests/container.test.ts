import "reflect-metadata";

import { describe, expect, it } from "vitest";

import { Container } from "../container.js";
import { Inject } from "../decorators/inject.js";
import { Injectable } from "../decorators/injectable.js";
import { CONFIG } from "../tokens.js";

describe("Container", () => {
  it("resolves a recursive dependency graph", () => {
    @Injectable()
    class C {}

    @Injectable()
    class B {
      constructor(public readonly c: C) {}
    }

    @Injectable()
    class A {
      constructor(public readonly b: B) {}
    }

    const container = new Container();

    const a = container.resolve(A);

    expect(a).toBeInstanceOf(A);
    expect(a.b).toBeInstanceOf(B);
    expect(a.b.c).toBeInstanceOf(C);
  });

  it("returns the same singleton instance", () => {
    @Injectable()
    class SingletonService {}

    const container = new Container();

    const first = container.resolve(SingletonService);

    const second = container.resolve(SingletonService);

    expect(first).toBe(second);
  });

  it("returns different transient instances", () => {
    @Injectable({
      scope: "transient",
    })
    class TransientService {}

    const container = new Container();

    const first = container.resolve(TransientService);

    const second = container.resolve(TransientService);

    expect(first).not.toBe(second);
  });

  it("@Inject resolves dependency by token", () => {
    interface Config {
      port: number;
      environment: string;
    }

    @Injectable()
    class ConfigConsumer {
      constructor(
        @Inject(CONFIG)
        public readonly config: Config,
      ) {}
    }

    const config: Config = {
      port: 3000,
      environment: "test",
    };

    const container = new Container();

    container.register(CONFIG, {
      useValue: config,
    });

    const consumer = container.resolve(ConfigConsumer);

    expect(consumer.config).toBe(config);
  });

  it("detects circular dependencies", () => {
    class A {
      constructor(public readonly b: B) {}
    }

    class B {
      constructor(public readonly a: A) {}
    }

    Injectable()(A);
    Injectable()(B);

    Reflect.defineMetadata("design:paramtypes", [B], A);

    Reflect.defineMetadata("design:paramtypes", [A], B);

    const container = new Container();

    expect(() => {
      container.resolve(A);
    }).toThrow(/A -> B -> A/);

    try {
      container.resolve(A);
    } catch (error) {
      expect(error).not.toBeInstanceOf(RangeError);
    }
  });
});
