/* Sample people and dates shared by the screens. Dates are around today, so nothing looks stale. */

export const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Margaret Hamilton", "Radia Perlman"];
export const personOptions = people.map((n) => ({ value: n, label: n, icon: "user" as const }));

/** A day from today, at an hour: at(1, 14.5) is tomorrow at 14:30. */
export const at = (day: number, hour = 0) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, 0, hour * 60);
};
export const ago = (minutes: number) => new Date(Date.now() - minutes * 60000);
export const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
