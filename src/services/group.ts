import { supabase } from './supabase'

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
    const {
      data: { session },
    } = await supabase.auth.getSession()

    const user = session?.user ?? null

    if (!user) {
      throw new Error('User is not authenticated.')
    }

    const { data, error } = await supabase.from('groups').insert([
      {
        name: groupName,
        owner_id: user.id,
        invite_code: generateInviteCode(),
      },
    ])

    if (error) {
      throw error;
    }

    return data
  },

  async getGroups() {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) return [];

    const userId = session.user.id;

    const [ownedData, joinedData] = await Promise.all([
      supabase
        .from('groups')
        .select(`
          *,
          group_members_count:group_members(count)
        `)
        .eq('owner_id', userId),

      supabase
        .from('groups')
        .select(`
          *,
          group_members!inner(user_id),
          group_members_count:group_members(count)
        `)
        .eq('group_members.user_id', userId)
    ]);

    if (ownedData.error) throw ownedData.error;
    if (joinedData.error) throw joinedData.error;

    const groupsMap = new Map<string, Group>();

    const formatGroup = (group: Group) => {
      const dbMemberCount = Number(group.group_members_count?.[0]?.count) || 0;

      return {
        id: group.id,
        name: group.name,
        invite_code: group.invite_code,
        owner_id: group.owner_id,
        memberCount: dbMemberCount + 1,
      };
    };

    ownedData.data?.forEach(group => {
      groupsMap.set(group.id, formatGroup(group));
    });

    joinedData.data?.forEach(group => {
      groupsMap.set(group.id, formatGroup(group));
    });

    return Array.from(groupsMap.values());
  },

  async deleteGroup(id: string) {
    await supabase
      .from('groups')
      .delete()
      .eq('id', id);
  },

  async joinGroup(inviteCode: string) {
    const { data: { session }, } = await supabase.auth.getSession()

    const user = session?.user ?? null

    if (!user) {
      throw new Error('User is not authenticated.')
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
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.user) {
      throw Error("User is not authenticated.")
    }

    const { error } = await supabase
      .from("group_members")
      .delete()
      .eq("group_id", groupId)
      .eq("user_id", session.user.id)

    if (error) {
      throw error;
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
