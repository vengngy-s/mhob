import { parseBook, type BookDish } from './parse';
import b2 from './batch-02';
import b3 from './batch-03';
import b4 from './batch-04';
import b5 from './batch-05';
import b6 from './batch-06';
import b7 from './batch-07';
import b8 from './batch-08';
import b9 from './batch-09';
import b10 from './batch-10';
import b11 from './batch-11';

/** Batches in the order they were added. `checked` turns true once the batch has been reviewed. */
export const BOOK_BATCHES: Array<{ name: string; checked: boolean; dishes: BookDish[] }> = [
  { name: 'cookbook-2', checked: true, dishes: parseBook(b2, true) },
  { name: 'cookbook-3', checked: true, dishes: parseBook(b3, true) },
  { name: 'cookbook-4', checked: true, dishes: parseBook(b4, true) },
  { name: 'cookbook-5', checked: true, dishes: parseBook(b5, true) },
  { name: 'cookbook-6', checked: true, dishes: parseBook(b6, true) },
  { name: 'cookbook-7', checked: true, dishes: parseBook(b7, true) },
  { name: 'cookbook-8', checked: true, dishes: parseBook(b8, true) },
  { name: 'cookbook-9', checked: true, dishes: parseBook(b9, true) },
  { name: 'cookbook-10', checked: true, dishes: parseBook(b10, true) },
  { name: 'cookbook-11', checked: true, dishes: parseBook(b11, true) },
];
