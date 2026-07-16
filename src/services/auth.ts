import { supabase } from './supabase'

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

    return { data, error };
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw error;
    }

    return { data, error };
  },

  async signOut() {
    return await supabase.auth.signOut();
  },

  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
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
