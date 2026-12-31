export function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true"><use href={`#i-${name}`} /></svg>;
}

export function ArrowUp() {
  return <Icon name="up" />;
}
