import { beforeAll, describe, expect, it } from 'vitest'

import { authService } from '@/services/auth'
import { groupService, type Group } from '@/services/group'
import { supabase } from '@/services/supabase'

interface Credentials {
  email: string
  password: string
}

const createUniqueCredentials = (): Credentials => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`

  return {
    email: `user-${suffix}@test.com`,
    password: `Pass!${suffix}`,
  }
}

const signUpAndSignIn = async (): Promise<Credentials> => {
  const credentials = createUniqueCredentials()

  const { error: signUpError } = await supabase.auth.signUp({
    email: credentials.email,
    password: credentials.password,
  })

  if (signUpError) {
    throw signUpError
  }

  await supabase.auth.signOut()
  await authService.signIn(credentials.email, credentials.password)

  return credentials
}

describe('groupService', () => {
  let owner: Credentials;
  let member: Credentials;

  beforeAll(async () => {
    owner = await signUpAndSignIn();
    member = await signUpAndSignIn();
  });

  it('Creates and deletes a group.', async () => {
    const group = await groupService.createGroup('Test Group');
    expect(group.id).toBeDefined();
    expect(group.name).toBe('Test Group');

    await groupService.deleteGroup(group.id);
    const groups = await groupService.getGroups();
    expect(groups.find((group: Group) => group.id === group.id)).toBeUndefined();
  });

  it('Allows a member to join and leave a group.', async () => {
    await authService.signIn(owner.email, owner.password);
    const group = await groupService.createGroup('Join Test');

    await authService.signIn(member.email, member.password);
    await groupService.joinGroup(group.invite_code);

    let groups = await groupService.getGroups();
    const foundGroup = groups.find((g: Group) => g.id === group.id);

    expect(foundGroup).toBeDefined();
    expect(foundGroup?.memberCount).toBe(2);

    await groupService.leaveGroup(group.id);
    groups = await groupService.getGroups();

    const remainingGroup = groups.find((g: Group) => g.id === group.id);

    expect(remainingGroup).toBeUndefined();
  });

  it('Throws error when joining a non-existent group.', async () => {
    await authService.signIn(member.email, member.password);
    await expect(groupService.joinGroup('INVALID_CODE'))
      .rejects.toThrow('Group not found.');
  });

  it('Prevents owner from joining their own group.', async () => {
    await authService.signIn(owner.email, owner.password);
    const group = await groupService.createGroup('Self Join Test');

    await expect(groupService.joinGroup(group.invite_code))
      .rejects.toThrow('User is already the owner of this group.');
  });

  it('Handles duplicate joins gracefully.', async () => {
    const group = await groupService.createGroup('Double Join Test');

    await authService.signIn(member.email, member.password);

    await groupService.joinGroup(group.invite_code);

    await expect(groupService.joinGroup(group.invite_code)).resolves.not.toThrow();
  });
});
