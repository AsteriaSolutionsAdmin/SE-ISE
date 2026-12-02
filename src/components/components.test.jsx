import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import RiskBadge from "./RiskBadge";
import StatusBadge from "./StatusBadge";
import ProgressBar from "./ProgressBar";
import SummaryCards from "./SummaryCards";

describe("RiskBadge", () => {
  it("shows 'At risk' for at-risk students", () => {
    render(<RiskBadge atRisk />);
    expect(screen.getByText("At risk")).toBeInTheDocument();
  });

  it("shows 'On track' otherwise", () => {
    render(<RiskBadge atRisk={false} />);
    expect(screen.getByText("On track")).toBeInTheDocument();
  });
});

describe("StatusBadge", () => {
  it("renders the status text", () => {
    render(<StatusBadge status="Probation" />);
    expect(screen.getByText("Probation")).toBeInTheDocument();
  });
});

describe("ProgressBar", () => {
  it("sets the bar width from value / max", () => {
    const { container } = render(<ProgressBar value={30} max={60} />);
    expect(container.querySelector("[style]")).toHaveStyle({ width: "50%" });
  });

  it("caps the width at 100%", () => {
    const { container } = render(<ProgressBar value={150} />);
    expect(container.querySelector("[style]")).toHaveStyle({ width: "100%" });
  });

  it("uses the danger colour below the threshold", () => {
    const { container } = render(<ProgressBar value={20} threshold={40} />);
    expect(container.querySelector("[style]")).toHaveClass("bg-destructive");
  });
});

describe("SummaryCards", () => {
  const summary = { total: 10, avgAttendance: 80, avgMarks: 35, avgAssignments: 90, atRisk: 3 };

  it("renders all five cards", () => {
    render(<SummaryCards summary={summary} />);
    for (const label of ["Students", "Attendance", "Average marks", "Assignments", "At risk"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("shows the at-risk percentage", () => {
    render(<SummaryCards summary={summary} />);
    expect(screen.getByText("30% of students shown")).toBeInTheDocument();
  });

  it("says attendance is above the requirement", () => {
    render(<SummaryCards summary={summary} />);
    expect(screen.getByText("Above the 75% requirement")).toBeInTheDocument();
  });

  it("handles an empty view", () => {
    render(<SummaryCards summary={{ total: 0, avgAttendance: 0, avgMarks: 0, avgAssignments: 0, atRisk: 0 }} />);
    expect(screen.getByText("no students")).toBeInTheDocument();
  });
});
