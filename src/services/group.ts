import { supabase } from './supabase'

import { authService } from '@/services/auth';

export interface Group {
  id: string;
  name: string;
  invite_code: string;
  owner_id: string;
  memberCount: number;
  group_members_count?: { count: string }[];
}

export const groupService = {
  async createGroup(groupName: string) {
    const user = await authService.getUser();

    const { data, error } = await supabase
      .from('groups')
      .insert([
        {
          name: groupName,
          owner_id: user.id,
          invite_code: generateInviteCode(),
        },
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  },

  async getGroups() {
    const { data, error } = await supabase
      .rpc('get_user_groups');

    if (error) {
      throw error;
    }

    return data.map((group: Group) => extractGroup(group));
  },

  async deleteGroup(id: string) {
    const { error } = await supabase
      .from('groups')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
  },

  async joinGroup(inviteCode: string) {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("You must be logged in to join a group.");
    }

    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('id, owner_id')
      .eq('invite_code', inviteCode)
      .maybeSingle();

    if (groupError) {
      throw groupError
    }

    if (!group) {
      throw new Error('Group not found.')
    }

    if (group.owner_id === user.id) {
      throw new Error('User is already the owner of this group.')
    }

    const { error } = await supabase
      .from('group_members')
      .insert({ group_id: group.id, user_id: user.id });

    if (error) {
      if (error.code === '23505') {
        console.log("User is already a member of this group.");
        return;
      }

      throw error;
    }
  },

  async leaveGroup(groupId: string) {
    const user = await authService.getUser();

    const { data: group, error: groupError } = await supabase
      .from('groups')
      .select('owner_id')
      .eq('id', groupId)
      .maybeSingle();

    if (groupError) {
      throw groupError;
    }

    if (!group) {
      throw new Error('Group not found.');
    }

    if (group.owner_id === user.id) {
      throw new Error('Group owner cannot leave their own group. Delete the group instead.');
    }

    const { data, error } = await supabase
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", user.id)
      .select('id');

    if (error) {
      throw error;
    }

    if (!data || data.length === 0) {
      throw new Error('User is not a member of this group.');
    }
  }
}

// Helper functions to generate an invite code

const generateInviteCode = () => {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789'

  let inviteCode = ''

  for (let i = 0; i < 8; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    const randomChar = characters[randomIndex]

    inviteCode += randomChar
  }

  return inviteCode
}

const extractGroup = (group: Group): Group => {
  const dbMemberCount = Number(group.group_members_count) || 0;

  return {
    id: group.id,
    name: group.name,
    invite_code: group.invite_code,
    owner_id: group.owner_id,
    memberCount: dbMemberCount,
  };
}
