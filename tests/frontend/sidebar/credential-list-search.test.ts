import { describe, expect, it } from "vitest";
import type { Credential } from "@termix-ssh/plugin-sdk/ui";
import { filterCredentialsBySearch } from "../../../src/frontend/sidebar/CredentialList";

function cred(name: string, username: string | null): Credential {
  return {
    id: name,
    name,
    username: username as string,
    type: "key",
  };
}

describe("filterCredentialsBySearch", () => {
  it("searches credentials that have no username without crashing", () => {
    const credentials = [cred("deploy key", null), cred("prod box", "root")];
    expect(
      filterCredentialsBySearch(credentials, "prod").map((c) => c.name),
    ).toEqual(["prod box"]);
  });

  it("matches by name or username case-insensitively", () => {
    const credentials = [cred("Deploy Key", null), cred("Prod Box", "Root")];
    expect(
      filterCredentialsBySearch(credentials, "deploy").map((c) => c.name),
    ).toEqual(["Deploy Key"]);
    expect(
      filterCredentialsBySearch(credentials, "ROOT").map((c) => c.name),
    ).toEqual(["Prod Box"]);
  });
});
