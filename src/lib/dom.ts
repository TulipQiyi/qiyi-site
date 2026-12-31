export const $ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T =>
  scope.querySelector(selector) as unknown as T;

export const $$ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T[] =>
  Array.from(scope.querySelectorAll(selector)) as unknown as T[];

export type StyleWithVars = CSSStyleDeclaration & { [key: `--${string}`]: string };

export function setVar(node: Element, name: string, value: string): void {
  (node as HTMLElement | SVGElement).style.setProperty(name, value);
}
