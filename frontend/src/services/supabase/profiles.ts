// Profile service placeholder

export const updateProfile = async (userId: string, data: Record<string, unknown>): Promise<{ error: Error | null }> => {
  console.log('updateProfile called for user:', userId, data);
  return { error: null };
};
