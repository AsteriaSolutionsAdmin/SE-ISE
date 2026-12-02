import { describe, it, expect } from "vitest";
import students from "../../public/students.json";
import {
  averageMarks,
  assignmentPercent,
  riskReasons,
  isAtRisk,
  grade,
  enrich,
  summarize,
  unique,
  subjectsOf,
  subjectAverages,
  countBy,
  classTrend,
} from "./analytics";

const make = (overrides = {}) => ({
  id: "T1",
  name: "Test Student",
  class: "SYMCA",
  attendance: 90,
  marks: { A: 80, B: 70 },
  assignments: { completed: 8, total: 10 },
  status: "Active",
  ...overrides,
});

describe("averageMarks", () => {
  it("averages all subject marks", () => {
    expect(averageMarks(make())).toBe(75);
  });

  it("rounds to one decimal place", () => {
    expect(averageMarks(make({ marks: { A: 70, B: 71, C: 71 } }))).toBe(70.7);
  });
});

describe("assignmentPercent", () => {
  it("returns completed / total as a whole percentage", () => {
    expect(assignmentPercent(make())).toBe(80);
    expect(assignmentPercent(make({ assignments: { completed: 1, total: 3 } }))).toBe(33);
  });
});

describe("risk detection", () => {
  it("is safe when attendance and marks are above thresholds", () => {
    expect(riskReasons(make())).toEqual([]);
    expect(isAtRisk(make())).toBe(false);
  });

  it("flags low attendance", () => {
    expect(riskReasons(make({ attendance: 74 }))).toEqual(["Attendance below 75%"]);
  });

  it("flags low marks", () => {
    expect(riskReasons(make({ marks: { A: 30, B: 40 } }))).toEqual(["Marks below 40%"]);
  });

  it("flags both at once", () => {
    const s = make({ attendance: 50, marks: { A: 10, B: 20 } });
    expect(riskReasons(s)).toHaveLength(2);
    expect(isAtRisk(s)).toBe(true);
  });

  it("treats exactly the threshold as safe", () => {
    expect(isAtRisk(make({ attendance: 75, marks: { A: 40, B: 40 } }))).toBe(false);
  });
});

describe("grade", () => {
  it.each([
    [95, "A+"],
    [85, "A+"],
    [80, "A"],
    [65, "B"],
    [55, "C"],
    [45, "D"],
    [39.9, "F"],
  ])("grade(%s) is %s", (avg, expected) => {
    expect(grade(avg)).toBe(expected);
  });
});

describe("enrich", () => {
  it("adds derived fields without dropping originals", () => {
    const [s] = enrich([make({ attendance: 60 })]);
    expect(s).toMatchObject({
      id: "T1",
      avgMarks: 75,
      assignmentPct: 80,
      atRisk: true,
      risks: ["Attendance below 75%"],
    });
  });
});

describe("summarize", () => {
  it("returns zeros for an empty list", () => {
    expect(summarize([])).toEqual({ total: 0, avgAttendance: 0, avgMarks: 0, atRisk: 0, avgAssignments: 0 });
  });

  it("averages enriched students", () => {
    const list = enrich([make({ attendance: 80 }), make({ attendance: 60 })]);
    expect(summarize(list)).toEqual({
      total: 2,
      avgAttendance: 70,
      avgMarks: 75,
      avgAssignments: 80,
      atRisk: 1,
    });
  });
});

describe("helpers", () => {
  it("unique removes duplicates and sorts", () => {
    expect(unique(["b", "a", "b"])).toEqual(["a", "b"]);
  });

  it("subjectsOf reads subjects from the first student", () => {
    expect(subjectsOf([make()])).toEqual(["A", "B"]);
    expect(subjectsOf([])).toEqual([]);
  });

  it("subjectAverages averages each subject", () => {
    const list = [make({ marks: { A: 80, B: 60 } }), make({ marks: { A: 60, B: 40 } })];
    expect(subjectAverages(list)).toEqual([
      { subject: "A", average: 70 },
      { subject: "B", average: 50 },
    ]);
  });

  it("countBy groups by key", () => {
    const list = [make(), make({ status: "Inactive" }), make()];
    expect(countBy(list, (s) => s.status)).toEqual([
      { name: "Active", value: 2 },
      { name: "Inactive", value: 1 },
    ]);
  });

  it("classTrend gives one row per class", () => {
    const list = enrich([make({ class: "FYMCA" }), make({ class: "SYMCA" }), make({ class: "SYMCA" })]);
    expect(classTrend(list).map((r) => r.class)).toEqual(["FYMCA", "SYMCA"]);
  });
});

describe("students.json data", () => {
  it("is a non-empty list", () => {
    expect(Array.isArray(students)).toBe(true);
    expect(students.length).toBeGreaterThan(0);
  });

  it("has unique ids", () => {
    const ids = students.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has valid values for every student", () => {
    const subjects = Object.keys(students[0].marks);
    for (const s of students) {
      expect(s.attendance).toBeGreaterThanOrEqual(0);
      expect(s.attendance).toBeLessThanOrEqual(100);
      expect(Object.keys(s.marks)).toEqual(subjects);
      for (const m of Object.values(s.marks)) {
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThanOrEqual(100);
      }
      expect(s.assignments.completed).toBeLessThanOrEqual(s.assignments.total);
    }
  });
});
