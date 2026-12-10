import { draw } from "../entities/draw";

test("assigns every participant exactly once without modifying the roster", () => {
  const roster = Object.freeze(["Anne", "Catherine", "Jackson", "July", "Joseph", "Nathalia"]);
  const assignments = draw(roster);
  expect(Array.from(assignments.keys()).sort()).toEqual([...roster].sort());
  expect(Array.from(assignments.values()).sort()).toEqual([...roster].sort());
  roster.forEach((participant) => expect(assignments.get(participant)).not.toBe(participant));
  expect(roster[0]).toBe("Anne");
});
