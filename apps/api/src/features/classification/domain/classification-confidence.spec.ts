import { needsReview } from './classification-confidence';

describe('needsReview', () => {
  it.each([0, 0.5, 0.79])('asks for review below 80%% confidence (%s)', (confidence) => {
    expect(needsReview(confidence)).toBe(true);
  });

  it.each([0.8, 0.95, 1])('trusts the classifier from 80%% confidence on (%s)', (confidence) => {
    expect(needsReview(confidence)).toBe(false);
  });
});
