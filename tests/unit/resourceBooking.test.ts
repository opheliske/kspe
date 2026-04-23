import { describe, it, expect } from "vitest";

function hasOverlap(
  existingStart: Date,
  existingEnd: Date,
  newStart: Date,
  newEnd: Date
): boolean {
  return newStart < existingEnd && newEnd > existingStart;
}

describe("Resource booking overlap detection", () => {
  it("detects direct overlap", () => {
    const eStart = new Date("2026-04-23T09:00:00Z");
    const eEnd   = new Date("2026-04-23T10:00:00Z");
    const nStart = new Date("2026-04-23T09:30:00Z");
    const nEnd   = new Date("2026-04-23T10:30:00Z");
    expect(hasOverlap(eStart, eEnd, nStart, nEnd)).toBe(true);
  });

  it("detects enclosing overlap", () => {
    const eStart = new Date("2026-04-23T09:00:00Z");
    const eEnd   = new Date("2026-04-23T12:00:00Z");
    const nStart = new Date("2026-04-23T10:00:00Z");
    const nEnd   = new Date("2026-04-23T11:00:00Z");
    expect(hasOverlap(eStart, eEnd, nStart, nEnd)).toBe(true);
  });

  it("allows back-to-back bookings", () => {
    const eStart = new Date("2026-04-23T09:00:00Z");
    const eEnd   = new Date("2026-04-23T10:00:00Z");
    const nStart = new Date("2026-04-23T10:00:00Z");
    const nEnd   = new Date("2026-04-23T11:00:00Z");
    expect(hasOverlap(eStart, eEnd, nStart, nEnd)).toBe(false);
  });

  it("allows non-adjacent bookings", () => {
    const eStart = new Date("2026-04-23T09:00:00Z");
    const eEnd   = new Date("2026-04-23T10:00:00Z");
    const nStart = new Date("2026-04-23T11:00:00Z");
    const nEnd   = new Date("2026-04-23T12:00:00Z");
    expect(hasOverlap(eStart, eEnd, nStart, nEnd)).toBe(false);
  });

  it("detects prefix overlap", () => {
    const eStart = new Date("2026-04-23T10:00:00Z");
    const eEnd   = new Date("2026-04-23T12:00:00Z");
    const nStart = new Date("2026-04-23T09:00:00Z");
    const nEnd   = new Date("2026-04-23T10:30:00Z");
    expect(hasOverlap(eStart, eEnd, nStart, nEnd)).toBe(true);
  });
});
