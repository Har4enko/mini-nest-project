import "reflect-metadata";

export const INJECT_METADATA = Symbol("mini-nest:inject");

export type InjectionToken = string | symbol;

export function Inject(token: InjectionToken): ParameterDecorator {
  return (target, _propertyKey, parameterIndex) => {
    const existing =
      Reflect.getMetadata(INJECT_METADATA, target) ??
      new Map<number, InjectionToken>();

    existing.set(parameterIndex, token);

    Reflect.defineMetadata(INJECT_METADATA, existing, target);
  };
}
