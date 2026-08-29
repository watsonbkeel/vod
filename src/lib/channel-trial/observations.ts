export type ObservationMilestones = {
  spoke: boolean;
  expressedIdea: boolean;
  published: boolean;
  formedDirection: boolean;
};

const milestoneLabels: Array<[keyof ObservationMilestones, string]> = [
  ["spoke", "已开口"],
  ["expressedIdea", "已表达创意"],
  ["published", "已完成主创发布"],
  ["formedDirection", "已形成“我想做……”方向"],
];

export function getObservationProgress(observation: ObservationMilestones) {
  const pending = milestoneLabels.filter(([key]) => !observation[key]).map(([, label]) => label);
  return { completed: milestoneLabels.length - pending.length, total: milestoneLabels.length, pending };
}
