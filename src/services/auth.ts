import { supabase } from '@/services/supabase'

import type { User } from "@supabase/supabase-js";

export const authService = {
  async signUp(email: string, password: string, firstName: string, lastName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "http://localhost:5173/dashboard", // TODO: change this to the prod URL when deploying
        data: { first_name: firstName, last_name: lastName }
      }
    });

    if (error) {
      throw error;
    }

    if (data.user) {
      await storeUserInfo(data.user);
    }

    return data;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw error;
    }

    return data;
  },

  async signOut() {
    return await supabase.auth.signOut();
  },

  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      throw new Error('Invalid session: User is not authenticated.');
    }

    return session;
  },

  async getUser() {
    // TODO: Cache the user object to avoid multiple calls to getSession()

    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) {
      throw new Error('Invalid session: User is not authenticated.');
    }

    return session?.user;
  }
}

async function storeUserInfo(user: User) {
  const { error } = await supabase.from("profiles").insert([
    {
      id: user.id,
      first_name: user.user_metadata.first_name,
      last_name: user.user_metadata.last_name,
    },
  ]);

  if (error) {
    console.error("Error storing user info: ", error);
  }
}
