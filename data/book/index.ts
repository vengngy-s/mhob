import { parseBook, type BookDish } from './parse';
import b2 from './batch-02';
import b3 from './batch-03';
import b4 from './batch-04';
import b5 from './batch-05';
import b6 from './batch-06';
import b7 from './batch-07';
import b8 from './batch-08';

/** Batches in the order they were added. `checked` turns true once a cook has marked the batch correct. */
export const BOOK_BATCHES: Array<{ name: string; checked: boolean; dishes: BookDish[] }> = [
  { name: 'cookbook-2', checked: false, dishes: parseBook(b2, false) },
  { name: 'cookbook-3', checked: false, dishes: parseBook(b3, false) },
  { name: 'cookbook-4', checked: false, dishes: parseBook(b4, false) },
  { name: 'cookbook-5', checked: false, dishes: parseBook(b5, false) },
  { name: 'cookbook-6', checked: false, dishes: parseBook(b6, false) },
  { name: 'cookbook-7', checked: false, dishes: parseBook(b7, false) },
  { name: 'cookbook-8', checked: false, dishes: parseBook(b8, false) },
];
