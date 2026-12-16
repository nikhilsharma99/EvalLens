import React from "react";
import { it, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { Table, Fields, parse } from "../src/ui";
it("displays the empty state", () => {
  render(<Table rows={[]} cols="id" />);
  expect(screen.getByText("No matching records")).toBeTruthy();
});
it("keeps verdict accessible without color", () => {
  render(<Table rows={[{ id: "one", status: "Fail" }]} cols="status" />);
  expect(screen.getByText("Fail")).toBeTruthy();
});
it("edits a reference without losing source", () => {
  let set = vi.fn();
  render(<Fields keys="reference" data={{ source: "Hi" }} set={set} />);
  fireEvent.change(screen.getByLabelText("Reference answer"), {
    target: { value: "Hallo" },
  });
  expect(set).toHaveBeenCalledWith({ source: "Hi", reference: "Hallo" });
});
it("parses quoted CSV", () =>
  expect(parse('title,feature\n"Hi, Jo",Translation', true)[0].title).toBe(
    "Hi, Jo",
  ));
it("rejects invalid CSV", () =>
  expect(() => parse("title,feature\na", true)).toThrow());
it("accepts JSON", () =>
  expect(parse('[{"title":"Case","feature":"Test"}]')).toHaveLength(1));
it("rejects objects", () => expect(() => parse("{}")).toThrow());
