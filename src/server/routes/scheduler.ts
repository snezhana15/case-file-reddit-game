import { Hono } from 'hono';
import { createPost } from '../core/post';

export const scheduler = new Hono();

// Runs once a day (see devvit.json) and posts the next case.
scheduler.post('/daily-case', async (c) => {
  try {
    const post = await createPost();
    console.log(`Daily case posted: ${post.id}`);
    return c.json({ status: 'ok' }, 200);
  } catch (error) {
    console.error('Daily case failed', error);
    return c.json({ status: 'error' }, 500);
  }
});
