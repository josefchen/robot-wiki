/**
 * A wide table on a phone. Each row becomes a record of the same cells in two
 * columns, the second set right, so nothing scrolls sideways and nothing is
 * left out (the data-phone-rows rules in app/globals.css). The table keeps the
 * heads of the record's first line; a value whose head is gone carries its name
 * in data-field-label. A cell says where it sits with the classes below; one
 * that says nothing takes the first column.
 */

/** The step below the record's first line, for everything under it. */
export const PHONE_SMALL = 'max-sm:text-[13px]';

/** The record's second column, for figures and short facts. */
export const PHONE_END = 'max-sm:col-start-2 max-sm:text-right';

/** A line of its own across the record. */
export const PHONE_LINE = `max-sm:col-span-full ${PHONE_SMALL}`;

/** A line that follows the record's other lines, wherever its column stands. */
export const PHONE_LAST_LINE = `${PHONE_LINE} max-sm:order-1`;

/**
 * The word after a name, such as "reported": the gap before it is a space, so
 * the word can take the next line where a long name leaves it no room.
 */
export const PHONE_MARK =
  "max-sm:ml-0 max-sm:before:whitespace-normal max-sm:before:[word-spacing:5px] max-sm:before:content-['_']";

/** Rows a phone shows before a table folds (components/ui/rows-fold.tsx). */
export const PHONE_ROWS = 10;
