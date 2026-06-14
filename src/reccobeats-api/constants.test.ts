import { describe, expect, it } from "vitest";
import { keyToKeyNumAndMode } from "./constants";

describe("keyToKeyNumAndMode", () => {
    it("Abm", () => {
        const result = keyToKeyNumAndMode("Abm");
        expect(result).toEqual({ key: 8, mode: 0 });
    });

    it("C#", () => {
        const result = keyToKeyNumAndMode("C#");
        expect(result).toEqual({ key: 1, mode: 1 });
    });
});
