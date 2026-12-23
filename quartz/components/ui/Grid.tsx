import { ComponentChildren } from "preact";

type GridProps = {
  class?: string;
  children?: ComponentChildren;
};

/** Универсальная сетка карточек (витрина каталога, группы, срезы). */
export function Grid({ class: cls, children }: GridProps) {
  return <div class={cls ?? "game-grid"}>{children}</div>;
}
