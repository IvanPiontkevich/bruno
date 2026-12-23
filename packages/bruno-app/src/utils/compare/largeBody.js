import { diffTextLines } from './bodyDiff';

export const LARGE_BODY_LIMIT = 5 * 1024 * 1024;

export const isLargeBody = (text = '', limit = LARGE_BODY_LIMIT) => text.length > limit;

export const diffLargeBody = (textA = '', textB = '', limit = LARGE_BODY_LIMIT) => {
  const { rows, limited } = diffTextLines(textA.slice(0, limit), textB.slice(0, limit));
  return { truncated: isLargeBody(textA, limit) || isLargeBody(textB, limit), limit, rows, limited };
};
