export const slugify = (text: string) => text.toLowerCase().trim().replace(/\s+/g, '-');

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
