import { expect, test } from "bun:test";
import { score } from "./scoring";
test("demo scenario gives warning signs", () => {
  expect(score(["no","yes","yes","yes","yes","no","no"], false, 15000).level).toBe("warn");
});
test("several unsure answers", () => {
  expect(score(["unsure","unsure","unsure","no","no","no","no"], false, 123).level).toBe("unknown");
});
