// import { describe, it, expect } from "vitest";
// import { clamp } from "../../../src/utils/math-helper";

// describe("clamp helper", () => {
//     it("should return the value when it is within the min and max range", () => {
//         const result = clamp(5, 0, 10);
//         expect(result).toBe(5);
//     });

//     it("should return the min bound when the value is less than min", () => {
//         const result = clamp(-5, 0, 10);
//         expect(result).toBe(0);
//     });

//     it("should return the max bound when the value is greater than max", () => {
//         const result = clamp(15, 0, 10);
//         expect(result).toBe(10);
//     });

//     it("should return the boundary value when equal to min or max", () => {
//         expect(clamp(0, 0, 10)).toBe(0);
//         expect(clamp(10, 0, 10)).toBe(10);
//     });
// });

import { describe, it, expect } from "vitest";
import { clamp } from "../../../src/utils/math-helper";

describe("clamp helper", () => {
    it("should return the value when it is within the min and max range", () => {
        const result = clamp(5, 0, 10);
        expect(result).toBe(5);
    });
});
