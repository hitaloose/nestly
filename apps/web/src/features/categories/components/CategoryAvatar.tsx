const LOCALE = 'pt-BR';

interface CategoryAvatarProps {
  name: string;
  color: string;
}

export function CategoryAvatar({ name, color }: CategoryAvatarProps) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className="flex size-8 flex-none items-center justify-center rounded-[9px] text-[13px] font-bold text-white"
    >
      {initialOf(name)}
    </span>
  );
}

function initialOf(name: string): string {
  return name.charAt(0).toLocaleUpperCase(LOCALE);
}
