import { context, reddit } from '@devvit/web/server';
import { getCase } from '../cases';
import { latestCaseNumber, nextCaseNumber } from './game';

export const createPost = async (opts: { reuseLatest?: boolean } = {}) => {
  const latest = await latestCaseNumber();
  const n = opts.reuseLatest && latest > 0 ? latest : await nextCaseNumber();
  const c = getCase(n);
  return await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: `🗂️ Case File #${n}: ${c.title}`,
    postData: { caseNumber: n },
    textFallback: {
      text: `Case File #${n}: ${c.title}. Open this post on new Reddit or the app to investigate.`,
    },
  });
};
