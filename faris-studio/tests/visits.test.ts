import { describe, expect, it } from "vitest";
import { countedAddress } from "@/lib/visits";

describe("visitor counter", () => {
  const count = (path: string) => countedAddress(`https://studio.example${path}`).replace("https://studio.example", "");

  it("names the post a visitor came from", () => {
    expect([count("/?from=threads-2"), count("/?from=LinkedIn#play"), count("/everything?from=cv")]).toEqual(["/from/threads-2", "/from/linkedin", "/from/cv"]);
  });

  it("drops everything else after the question mark", () => {
    expect([count("/"), count("/everything?email=me@example.com"), count("/projects/tahoo?fbclid=abc#top")]).toEqual(["/", "/everything", "/projects/tahoo"]);
  });

  it("does not take just anything for a name", () => {
    expect([count("/?from="), count("/?from=../../x"), count(`/?from=${"a".repeat(41)}`)]).toEqual(["/", "/", "/"]);
  });
});
