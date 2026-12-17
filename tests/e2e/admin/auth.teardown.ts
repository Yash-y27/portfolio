import { rmSync } from "node:fs";
import { test as teardown } from "@playwright/test";
import { AUTH_DIR, deleteUser, readAdminUser } from "./support";

teardown("delete the test admin", async () => {
  const admin = readAdminUser();
  if (admin) await deleteUser(admin.id);
  rmSync(AUTH_DIR, { recursive: true, force: true });
});
