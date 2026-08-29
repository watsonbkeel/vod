export const HOMEWORK_QUESTION_TYPES = [
  "short_text",
  "short_text_group",
  "long_text",
  "multi_select_reason",
  "judge_reason",
  "ai_prompt_record",
  "reflection",
] as const;

export type HomeworkQuestionType = (typeof HOMEWORK_QUESTION_TYPES)[number];

export type ParsedHomeworkQuestion = {
  id: string;
  type: HomeworkQuestionType;
  title: string;
  prompt: string;
  required: boolean;
  minutes: number | null;
  min?: number;
  max?: number;
  minWords?: number;
  maxWords?: number;
  options: string[];
  fields: string[];
  statements: string[];
  teacherReference: string;
};

export type ParsedHomeworkMarkdown = {
  title: string;
  lessonNo: number | null;
  version: number | null;
  estimatedMinutes: string;
  rawMarkdown: string;
  questions: ParsedHomeworkQuestion[];
  deliverables: string[];
  parentSummary: string[];
};

const QUESTION_TYPE_SET = new Set<string>(HOMEWORK_QUESTION_TYPES);
const QUESTION_CONTENT_STOP_HEADINGS = new Set(["提交物", "平台记录/家长可见摘要建议"]);

function stripQuotes(value: string) {
  return value.trim().replace(/^["']|["']$/g, "");
}

function parseFrontmatter(rawMarkdown: string) {
  const normalized = rawMarkdown.replace(/\r\n/g, "\n");

  if (!normalized.startsWith("---\n")) {
    return { metadata: {} as Record<string, string>, body: normalized };
  }

  const endIndex = normalized.indexOf("\n---", 4);

  if (endIndex === -1) {
    return { metadata: {} as Record<string, string>, body: normalized };
  }

  const metadata = Object.fromEntries(
    normalized
      .slice(4, endIndex)
      .split("\n")
      .map((line) => line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/))
      .filter((match): match is RegExpMatchArray => Boolean(match))
      .map((match) => [match[1], stripQuotes(match[2])]),
  );

  return { metadata, body: normalized.slice(endIndex + 5).trimStart() };
}

function parseMetaComment(line: string) {
  const match = line.trim().match(/^<!--\s*([\s\S]*?)\s*-->$/);
  if (!match) return null;

  return Object.fromEntries(
    match[1]
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [key, ...valueParts] = part.split(":");
        return [key.trim(), valueParts.join(":").trim()];
      })
      .filter(([key, value]) => key && value),
  ) as Record<string, string>;
}

function parseBoolean(value: string | undefined, fallback = true) {
  if (value === undefined) return fallback;
  return value.toLowerCase() !== "false";
}

function parseNumber(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function cleanQuestionTitle(heading: string) {
  return heading.replace(/^#+\s*/, "").replace(/^\d+[.、]\s*/, "").trim();
}

function splitTeacherReference(content: string) {
  const marker = content.match(/\n(?:教师参考|推荐答案方向)：/);

  if (!marker || marker.index === undefined) {
    return { prompt: content.trim(), teacherReference: "" };
  }

  return {
    prompt: content.slice(0, marker.index).trim(),
    teacherReference: content.slice(marker.index).replace(/^\n?(?:教师参考|推荐答案方向)：\s*/, "").trim(),
  };
}

function trimQuestionContent(content: string) {
  const lines = content.split("\n");
  const stopIndex = lines.findIndex((line) => {
    const match = line.match(/^##\s+(.+?)\s*$/);
    return Boolean(match && QUESTION_CONTENT_STOP_HEADINGS.has(match[1].trim()));
  });

  return (stopIndex === -1 ? content : lines.slice(0, stopIndex).join("\n")).trim();
}

function bulletItems(content: string) {
  return content
    .split("\n")
    .map((line) => line.match(/^\s*[-*]\s+(?:\[[ xX]\]\s*)?(.+?)\s*$/)?.[1]?.trim())
    .filter((item): item is string => Boolean(item));
}

function numberedItems(content: string) {
  return content
    .split("\n")
    .map((line) => line.match(/^\s*\d+[.、]\s+(.+?)\s*$/)?.[1]?.trim())
    .filter((item): item is string => Boolean(item));
}

function sectionItems(body: string, heading: string) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = body.match(new RegExp(`\\n## ${escaped}\\n([\\s\\S]*?)(?=\\n## |$)`));
  return match ? bulletItems(match[1]) : [];
}

export function parseHomeworkMarkdown(rawMarkdown: string, fallbackTitle = "课后作业"): ParsedHomeworkMarkdown {
  const { metadata, body } = parseFrontmatter(rawMarkdown.trim());
  const title = body.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallbackTitle;
  const questionMatches = Array.from(body.matchAll(/^###\s+(.+)$/gm));
  const questions: ParsedHomeworkQuestion[] = [];

  for (let index = 0; index < questionMatches.length; index += 1) {
    const match = questionMatches[index];
    const headingStart = match.index ?? 0;
    const nextStart = questionMatches[index + 1]?.index ?? body.length;
    const block = body.slice(headingStart, nextStart).trim();
    const lines = block.split("\n");
    const meta = parseMetaComment(lines[1] ?? "");

    if (!meta) continue;

    if (!meta.id) {
      throw new Error(`作业题目“${cleanQuestionTitle(lines[0])}”缺少 id`);
    }

    if (!meta.type || !QUESTION_TYPE_SET.has(meta.type)) {
      throw new Error(`作业题目“${cleanQuestionTitle(lines[0])}”的 type 无效`);
    }

    const content = trimQuestionContent(lines.slice(2).join("\n"));
    const { prompt, teacherReference } = splitTeacherReference(content);
    const options = meta.type === "multi_select_reason" ? bulletItems(prompt.split(/可选项：/)[1] ?? prompt) : [];
    const fields = meta.type === "short_text_group" ? bulletItems(prompt) : [];
    const statements = meta.type === "judge_reason" ? numberedItems(prompt) : [];

    questions.push({
      id: meta.id,
      type: meta.type as HomeworkQuestionType,
      title: cleanQuestionTitle(lines[0]),
      prompt,
      required: parseBoolean(meta.required),
      minutes: parseNumber(meta.minutes) ?? null,
      min: parseNumber(meta.min),
      max: parseNumber(meta.max),
      minWords: parseNumber(meta.minWords),
      maxWords: parseNumber(meta.maxWords),
      options,
      fields,
      statements,
      teacherReference,
    });
  }

  if (questions.length === 0) {
    throw new Error("作业文档没有解析到任何带元数据的题目");
  }

  if (!questions.some((question) => question.type === "reflection" || question.id === "reflection")) {
    throw new Error("作业文档缺少学习心得与思考题");
  }

  const ids = new Set<string>();
  for (const question of questions) {
    if (ids.has(question.id)) {
      throw new Error(`作业题目 id 重复：${question.id}`);
    }
    ids.add(question.id);
  }

  return {
    title,
    lessonNo: parseNumber(metadata.lessonNo) ?? null,
    version: parseNumber(metadata.version) ?? null,
    estimatedMinutes: metadata.estimatedMinutes ?? "",
    rawMarkdown,
    questions,
    deliverables: sectionItems(body, "提交物"),
    parentSummary: sectionItems(body, "平台记录/家长可见摘要建议"),
  };
}
