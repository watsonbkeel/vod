import { z } from "zod";
import { prisma } from "@/lib/db";
import type { ParsedHomeworkQuestion } from "./markdown";

type HomeworkAnswer = {
  questionId: string;
  answer: string;
};

const gradingResultSchema = z.object({
  overallLevel: z.enum(["excellent", "good", "needs_improvement", "incomplete"]),
  score: z.number().int().min(0).max(100),
  summaryForStudent: z.string().min(1),
  summaryForParent: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1).max(5),
  issues: z
    .array(
      z.object({
        questionId: z.string().min(1),
        questionTitle: z.string().min(1),
        studentAnswerSummary: z.string().min(1),
        feedback: z.string().min(1),
        suggestedImprovement: z.string().min(1),
        referenceDirection: z.string().min(1),
      }),
    )
    .max(12),
  nextSteps: z.array(z.string().min(1)).min(1).max(5),
  needsTeacherReview: z.boolean(),
});

export type HomeworkGradingResult = z.infer<typeof gradingResultSchema>;

function asQuestions(value: unknown) {
  return Array.isArray(value) ? (value as ParsedHomeworkQuestion[]) : [];
}

function asAnswers(value: unknown) {
  return Array.isArray(value) ? (value as HomeworkAnswer[]) : [];
}

function redactSensitive(value: string) {
  return value
    .replace(/sk-[A-Za-z0-9_-]+/g, "<redacted-api-key>")
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/g, "Bearer <redacted>")
    .slice(0, 800);
}

function getOpenAiBaseUrl() {
  const baseUrl = process.env.OPENAI_BASE_URL?.trim();

  if (!baseUrl) {
    throw new Error("OPENAI_BASE_URL 未配置");
  }

  return baseUrl.replace(/\/+$/, "");
}

function getOpenAiApiKey() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY 未配置");
  }

  return apiKey;
}

function getGradingModel() {
  return process.env.OPENAI_HOMEWORK_GRADING_MODEL?.trim() || "gpt-5.4-mini";
}

function buildSystemPrompt() {
  return [
    "你是一位有耐心、懂青少年学习心理的 AI 编程课助教，正在批改 9-15 岁学生的课后作业。",
    "你的反馈必须鼓励为主，具体、温和、有建设性。即使学生答案敷衍、漏答或方向不对，也不能羞辱、贴标签、制造焦虑，不能使用“很差”“不认真”“你错了”这类直接否定表达。",
    "你的目标是帮助学生知道：哪里做得好、哪里需要补充、正确方向是什么、下一步怎么改。要让家长看到孩子的学习状态被认真关注，平台正在帮助孩子进步。",
    "需要指出正确方向或参考思路，但不要只公布标准答案；要引导学生自己补充和修正。",
    "所有输出必须是符合 JSON schema 的 JSON，不要输出 Markdown，不要额外解释。",
  ].join("\n");
}

function buildUserPrompt(input: {
  courseTitle: string;
  lessonTitle: string;
  homeworkTitle: string;
  questions: ParsedHomeworkQuestion[];
  answers: HomeworkAnswer[];
  reflection: string;
}) {
  const answerMap = new Map(input.answers.map((answer) => [answer.questionId, answer.answer]));
  const questions = input.questions.map((question) => ({
    id: question.id,
    title: question.title,
    prompt: question.prompt,
    type: question.type,
    required: question.required,
    studentAnswer: question.type === "reflection" || question.id === "reflection" ? input.reflection : answerMap.get(question.id) || "",
  }));

  return JSON.stringify(
    {
      task: "请结合课程、课时、作业题目和学生答案，给出温和、具体、正向的 AI 助教批改反馈。",
      courseTitle: input.courseTitle,
      lessonTitle: input.lessonTitle,
      homeworkTitle: input.homeworkTitle,
      questions,
      reflection: input.reflection,
      outputRequirements: {
        language: "zh-CN",
        audience: "9-15 岁学生与家长",
        tone: "鼓励、温和、具体、有建设性",
        mustDo: ["指出学生已经做好的地方", "温和指出漏答、敷衍、答非所问或理解偏差", "给出每个主要问题的改进建议", "给出正确思路或参考方向", "家长反馈要让家长放心并知道下一步怎么陪伴"],
        mustAvoid: ["羞辱学生", "使用很差、不认真、你错了等直接否定", "制造焦虑", "只给分数不解释", "只公布答案不引导"],
      },
    },
    null,
    2,
  );
}

function getJsonSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["overallLevel", "score", "summaryForStudent", "summaryForParent", "strengths", "issues", "nextSteps", "needsTeacherReview"],
    properties: {
      overallLevel: { type: "string", enum: ["excellent", "good", "needs_improvement", "incomplete"] },
      score: { type: "integer", minimum: 0, maximum: 100 },
      summaryForStudent: { type: "string" },
      summaryForParent: { type: "string" },
      strengths: { type: "array", minItems: 1, maxItems: 5, items: { type: "string" } },
      issues: {
        type: "array",
        maxItems: 12,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["questionId", "questionTitle", "studentAnswerSummary", "feedback", "suggestedImprovement", "referenceDirection"],
          properties: {
            questionId: { type: "string" },
            questionTitle: { type: "string" },
            studentAnswerSummary: { type: "string" },
            feedback: { type: "string" },
            suggestedImprovement: { type: "string" },
            referenceDirection: { type: "string" },
          },
        },
      },
      nextSteps: { type: "array", minItems: 1, maxItems: 5, items: { type: "string" } },
      needsTeacherReview: { type: "boolean" },
    },
  };
}

function extractOutputText(response: unknown) {
  const payload = response as {
    output_text?: unknown;
    output?: Array<{ content?: Array<{ type?: string; text?: unknown; content?: unknown }> }>;
    choices?: Array<{ message?: { content?: unknown }; text?: unknown }>;
  };

  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text;
  }

  const outputText = payload.output
    ?.flatMap((item) => item.content ?? [])
    .map((item) => {
      if (typeof item.text === "string") return item.text;
      if (typeof item.content === "string") return item.content;
      return "";
    })
    .find((text) => text.trim());

  if (outputText) {
    return outputText;
  }

  const choiceText = payload.choices
    ?.map((choice) => {
      if (typeof choice.message?.content === "string") return choice.message.content;
      if (typeof choice.text === "string") return choice.text;
      return "";
    })
    .find((text) => text.trim());

  if (choiceText) {
    return choiceText;
  }

  throw new Error("AI 批改没有返回文本结果");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function findGradingResultObject(value: unknown, depth = 0): unknown {
  if (depth > 8) return null;

  if (isRecord(value)) {
    if (typeof value.summaryForStudent === "string" && typeof value.summaryForParent === "string") {
      return value;
    }

    for (const child of Object.values(value)) {
      const found = findGradingResultObject(child, depth + 1);
      if (found) return found;
    }
  }

  if (Array.isArray(value)) {
    for (const child of value) {
      const found = findGradingResultObject(child, depth + 1);
      if (found) return found;
    }
  }

  return null;
}

function extractJsonObject(text: string) {
  const start = text.indexOf("{");

  if (start === -1) {
    throw new Error("AI 批改没有返回 JSON 对象");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const char = text[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === "\"") {
        inString = false;
      }
      continue;
    }

    if (char === "\"") {
      inString = true;
    } else if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  throw new Error("AI 批改返回的 JSON 不完整");
}

function parseGradingPayload(payload: unknown) {
  const directObject = findGradingResultObject(payload);

  if (directObject) {
    return gradingResultSchema.parse(directObject);
  }

  const parsed = JSON.parse(extractJsonObject(extractOutputText(payload)));

  return gradingResultSchema.parse(parsed);
}

async function callOpenAiForGrading(input: {
  courseTitle: string;
  lessonTitle: string;
  homeworkTitle: string;
  questions: ParsedHomeworkQuestion[];
  answers: HomeworkAnswer[];
  reflection: string;
}) {
  const response = await fetch(`${getOpenAiBaseUrl()}/v1/responses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getOpenAiApiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: getGradingModel(),
      instructions: buildSystemPrompt(),
      input: buildUserPrompt(input),
      max_output_tokens: 4000,
      text: {
        format: {
          type: "json_schema",
          name: "homework_grading_result",
          strict: true,
          schema: getJsonSchema(),
        },
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`AI 批改请求失败（HTTP ${response.status}）：${redactSensitive(errorText)}`);
  }

  const payload = await response.json();
  return parseGradingPayload(payload);
}

export async function gradeHomeworkSubmission(submissionId: string) {
  const submission = await prisma.lessonHomeworkSubmission.findUnique({
    where: { id: submissionId },
    include: {
      course: { select: { title: true } },
      lesson: { select: { title: true } },
      homework: { select: { title: true } },
    },
  });

  if (!submission) {
    throw new Error("作业提交记录不存在");
  }

  await prisma.lessonHomeworkSubmission.update({
    where: { id: submission.id },
    data: { gradingStatus: "grading", gradingError: null },
  });

  try {
    const result = await callOpenAiForGrading({
      courseTitle: submission.course.title,
      lessonTitle: submission.lesson.title,
      homeworkTitle: submission.homework.title,
      questions: asQuestions(submission.questionSnapshot),
      answers: asAnswers(submission.answers),
      reflection: submission.reflection,
    });

    return prisma.lessonHomeworkSubmission.update({
      where: { id: submission.id },
      data: {
        gradingStatus: "graded",
        gradingResult: result,
        gradingError: null,
        gradedAt: new Date(),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? redactSensitive(err.message) : "AI 批改失败";

    await prisma.lessonHomeworkSubmission.update({
      where: { id: submission.id },
      data: { gradingStatus: "failed", gradingError: message },
    });

    throw new Error(message);
  }
}

export async function scheduleHomeworkGrading(submissionId: string) {
  await prisma.lessonHomeworkSubmission.update({
    where: { id: submissionId },
    data: { gradingStatus: "pending", gradingError: null },
  });

  await gradeHomeworkSubmission(submissionId);
}
