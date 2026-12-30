/** What goes between a toast's title and description when they are read out: a full stop, unless the title already ends in one. */
export const titleSeparator = (title: unknown) => (typeof title === "string" && /[.!?…:]\s*$/.test(title) ? " " : ". ");
