export type Book = {
  id: number;
  title: string;
  author: string;
  description: string;
  image: string;
};

export const conditions = [
  { value: 'neuf', label: 'Comme neuf' },
  { value: 'bon', label: 'Bon état' },
  { value: 'use', label: 'Usé' },
] as const;

export type BookDraft = {
  title: string;
  author: string;
  condition: (typeof conditions)[number]['value'];
  year: string;
  description: string;
};

export type Cover = { uri: string; format: 'jpg' | 'png' };

function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function filterBooks(books: Book[], query: string) {
  const search = normalize(query);
  return books.filter(({ title, author }) => normalize(`${title} ${author}`).includes(search));
}
