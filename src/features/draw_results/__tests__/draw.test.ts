import { draw } from "../entities/draw";

test("assigns every participant exactly once without modifying the roster", () => {
  const roster = Object.freeze(["Anne", "Catherine", "Jackson", "July", "Joseph", "Nathalia"]);
  const assignments = draw(roster);
  expect(Array.from(assignments.keys()).sort()).toEqual([...roster].sort());
  expect(Array.from(assignments.values()).sort()).toEqual([...roster].sort());
  roster.forEach((participant) => expect(assignments.get(participant)).not.toBe(participant));
  expect(roster[0]).toBe("Anne");
});

test.each([3, 4, 8])("draw forms one complete cycle for %i distinct names", (size) => {
  const roster = Object.freeze(Array.from({ length: size }, (_, index) => `Fixture ${index}`));
  const assignments = draw(roster);
  const visited = new Set<string>();
  let current = roster[0];
  for (let index = 0; index < size; index++) {
    expect(visited.has(current)).toBe(false);
    visited.add(current);
    const recipient = assignments.get(current);
    expect(recipient).toBeDefined();
    expect(recipient).not.toBe(current);
    current = recipient!;
  }
  expect(current).toBe(roster[0]);
  expect(visited.size).toBe(size);
  expect(Array.from(assignments.values()).sort()).toEqual([...roster].sort());
});
