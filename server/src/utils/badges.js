export async function grantBadges(user, ids) {
  const fresh = ids.filter((id) => !user.badges.includes(id));
  if (fresh.length) {
    user.badges.push(...fresh);
    await user.save();
  }
  return fresh;
}