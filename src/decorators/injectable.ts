import "reflect-metadata";

export type Scope = "singleton" | "transient";

export interface InjectableOptions {
  scope?: Scope;
}

export const INJECTABLE_METADATA = Symbol("mini-nest:injectable");

export function Injectable(options: InjectableOptions = {}): ClassDecorator {
  return (target) => {
    Reflect.defineMetadata(
      INJECTABLE_METADATA,
      {
        scope: options.scope ?? "singleton",
      },
      target,
    );
  };
}
