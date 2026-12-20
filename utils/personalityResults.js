function isValidResult(scores) {
  return Array.isArray(scores)
    && scores.length === 4
    && scores.every((score) => Number.isFinite(score) && score >= 0 && score <= 100);
}

export function getPersonalityResults(user) {
  if (!user?._id) return null;

  if (user.personalityTestCompletedAt) {
    const scores = [user.adventurous, user.social, user.creative, user.energetic];
    return isValidResult(scores) ? scores : null;
  }

  // Keep results from the earlier browser-only version visible on this device.
  try {
    const scores = JSON.parse(globalThis.localStorage?.getItem(`jamaa:personality-results:${user._id}`) ?? "null");
    return isValidResult(scores) ? scores : null;
  } catch {
    return null;
  }
}
