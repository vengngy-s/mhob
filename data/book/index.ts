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

/** Batches in the order they were added. `checked` turns true once a cook has marked the batch correct. */
export const BOOK_BATCHES: Array<{ name: string; checked: boolean; dishes: BookDish[] }> = [
  { name: 'cookbook-2', checked: false, dishes: parseBook(b2, false) },
  { name: 'cookbook-3', checked: false, dishes: parseBook(b3, false) },
  { name: 'cookbook-4', checked: false, dishes: parseBook(b4, false) },
  { name: 'cookbook-5', checked: false, dishes: parseBook(b5, false) },
  { name: 'cookbook-6', checked: false, dishes: parseBook(b6, false) },
  { name: 'cookbook-7', checked: false, dishes: parseBook(b7, false) },
  { name: 'cookbook-8', checked: false, dishes: parseBook(b8, false) },
  { name: 'cookbook-9', checked: false, dishes: parseBook(b9, false) },
  { name: 'cookbook-10', checked: false, dishes: parseBook(b10, false) },
  { name: 'cookbook-11', checked: false, dishes: parseBook(b11, false) },
];
