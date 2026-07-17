import { describe, it, expect, beforeEach, beforeAll } from "vitest";

import { authService } from "@/services/auth";
import { supabase } from "@/services/supabase";

describe("Auth Service Signup Integration Tests", () => {
  beforeEach(async () => {
    await supabase.auth.signOut()
  })

  it("Signs up a new user and checks that their info (first and last name) was stored in the db.", async () => {
    const email = `user-${Date.now()}@test.com`
    const password = "password123"
    const firstName = "John"
    const lastName = "Doe"

    const result = await authService.signUp(
      email,
      password,
      firstName,
      lastName
    );

    // Assert: There are no errors and a valid JSON object was returned.

    expect(result).toBeDefined();

    // Assert: The user's email, first name, and last name matches what was given on sign up.

    const user = result.user!;

    expect(user.email).toBe(email);
    expect(user.user_metadata.first_name).toBe(firstName);
    expect(user.user_metadata.last_name).toBe(lastName);

    // Assert: That the user's metadata was stored in the 'profiles' table.

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    expect(signInError).toBeNull();

    const { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    expect(profileError).toBeNull();
    expect(profileRow).toBeDefined();
    expect(profileRow.first_name).toBe(firstName);
    expect(profileRow.last_name).toBe(lastName);
  })
})

describe("Auth Service Signin Integration Tests", () => {
  const email = `user-${Date.now()}@test.com`
  const password = "password123"

  beforeAll(async () => {
    const { error } = await supabase.auth.signUp(
      {
        email: email,
        password: password
      }
    )

    if (error) {
      throw new Error(`Pre-test user seeding failed: ${error}`);
    }
  });

  beforeEach(async () => {
    await supabase.auth.signOut();
  });

  it("Signs a user in and then signs them out, ensuring there is no active auth session.", async () => {
    const result = await authService.signIn(email, password);

    // Assert: There are no errors and a valid JSON object was returned.

    expect(result).toBeDefined();

    // Assert: There is a session and a user in the result.

    expect(result.session).toBeDefined();
    expect(result.user).toBeDefined();

    // Assert: There is a access token and the user's email matches what was passed.

    expect(result.session?.access_token).toBeTypeOf("string");
    expect(result.user?.email).toBe(email);

    // Sign the user out.

    const signOutResult = await authService.signOut();

    // Assert: There are no errors.

    expect(signOutResult.error).toBeNull();

    // Assert: There is no session. If the session is null, it is safe to assume the user is not authenticated.

    await expect(authService.getSession()).rejects.toThrow('Invalid session: User is not authenticated.');
  })

  it("Signs a user in and checks that the session is valid.", async () => {
    const result = await authService.signIn(email, password);

    // Assert: There are no errors and a valid JSON object was returned.

    expect(result).toBeDefined();

    // Assert: The session is not null and a the user's email matches the one used for signing in.

    const session = await authService.getSession();

    expect(session).toBeDefined();
    expect(session?.user?.email).toBe(email);
  })
})

