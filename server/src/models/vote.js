import User from '../models/User.js';
import { grantBadges } from './badges.js';

export async function toggleVote(doc, me) {
  const had = doc.votes.some((v) => v.equals(me._id));
  if (had) doc.votes.pull(me._id);
  else doc.votes.push(me._id);
  doc.helpful = doc.votes.length;
  await doc.save();

  const d = had ? -1 : 1;
  const author = await User.findByIdAndUpdate(doc.user, { $inc: { points: d * 2, helpfulReceived: d } }, { new: true });
  if (author && author.helpfulReceived >= 10) await grantBadges(author, ['helper-10']);
  return { helpful: doc.helpful, voted: !had };
}