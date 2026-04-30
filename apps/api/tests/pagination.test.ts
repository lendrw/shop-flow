import { describe, expect, it } from "vitest";
import { getPagination } from "../src/shared/utils/pagination.js";

describe("getPagination", () => {
  it("normalizes invalid pagination", () => {
    expect(getPagination(0, 0)).toEqual({
      page: 1,
      perPage: 12,
      skip: 0,
      take: 12
    });
  });

  it("calculates skip and limits perPage", () => {
    expect(getPagination(3, 500)).toEqual({
      page: 3,
      perPage: 100,
      skip: 200,
      take: 100
    });
  });

  it("accepts numeric string values", () => {
    expect(getPagination("2" as never, "25" as never)).toEqual({
      page: 2,
      perPage: 25,
      skip: 25,
      take: 25
    });
  });
});
