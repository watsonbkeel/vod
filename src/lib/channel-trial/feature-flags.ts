type FlagEnv = {
  CHANNEL_TRIAL_ENABLED?: string;
  CHANNEL_TRIAL_PUBLIC_ENABLED?: string;
};

function isTrue(value?: string) {
  return value?.toLowerCase() === "true";
}

export function isChannelTrialEnabled(env: FlagEnv = process.env as FlagEnv) {
  return isTrue(env.CHANNEL_TRIAL_ENABLED);
}

export function isChannelTrialPublicEnabled(env: FlagEnv = process.env as FlagEnv) {
  return isChannelTrialEnabled(env) && isTrue(env.CHANNEL_TRIAL_PUBLIC_ENABLED);
}
