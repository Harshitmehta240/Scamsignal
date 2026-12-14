export default function publicUser(u) {
  return {
    id: u._id,
    name: u.name,
    username: u.username,
    email: u.email,
    bio: u.bio,
    points: u.points,
    badges: u.badges,
    role: u.role,
    saveHistory: u.saveHistory,
    createdAt: u.createdAt,
  };
}