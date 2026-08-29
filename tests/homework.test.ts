import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseHomeworkMarkdown } from "@/lib/homework/markdown";

const lessonEightSample = `---
lessonNo: 8
version: 1
estimatedMinutes: "15-20"
---

# 第8课｜测试、发布与项目展示

## 作业名称
**我的 3 分钟项目展示与复盘卡**

## 对应知识点
- 最终联调清单：登录、班级、发布、互动、治理、手机体验

## 作业目标
学生能用测试清单复盘作品状态。

## 作业题目设计

### 1. 最终跑通清单
<!-- id: q1; type: multi_select_reason; required: true; minutes: 3; min: 4; max: 8 -->

请选择你已经跑通或已经理解的功能，并写一句说明。

可选项：
- 注册/登录正常
- 创建班级/申请加入/管理员审核
- 发布文字日记
- 匿名开关可用

教师参考：
重点看学生是否覆盖核心闭环。

### 2. 测试角色剧本
<!-- id: q2; type: short_text_group; required: true; minutes: 3 -->

请选择 2 个角色，写出他们要测试什么，以及可能发现什么问题：

- 角色1是谁？要测试什么？可能发现什么问题？
- 角色2是谁？要测试什么？可能发现什么问题？

### 3. 学习心得与思考
<!-- id: reflection; type: reflection; required: true; minutes: 5; minWords: 80; maxWords: 180 -->

回顾 8 节课，你最重要的收获是什么？

## 提交物
- 最终跑通清单
- 测试角色剧本
- 学习心得与思考

## 平台记录/家长可见摘要建议
- 学生项目核心流程跑通程度：高/中/低
- 家长推送一句话：孩子已经完成展示。
`;

describe("homework markdown parser", () => {
  it("parses structured lesson homework markdown", () => {
    const parsed = parseHomeworkMarkdown(lessonEightSample);

    assert.equal(parsed.lessonNo, 8);
    assert.equal(parsed.version, 1);
    assert.equal(parsed.estimatedMinutes, "15-20");
    assert.equal(parsed.title, "第8课｜测试、发布与项目展示");
    assert.equal(parsed.questions.length, 3);
    assert.equal(parsed.questions[0].id, "q1");
    assert.equal(parsed.questions[0].type, "multi_select_reason");
    assert.equal(parsed.questions[0].options.length, 4);
    assert.equal(parsed.questions[0].teacherReference, "重点看学生是否覆盖核心闭环。");
    assert.deepEqual(parsed.questions[1].fields, [
      "角色1是谁？要测试什么？可能发现什么问题？",
      "角色2是谁？要测试什么？可能发现什么问题？",
    ]);
    assert.equal(parsed.questions[2].id, "reflection");
    assert.equal(parsed.questions[2].prompt, "回顾 8 节课，你最重要的收获是什么？");
    assert.ok(!parsed.questions[2].prompt.includes("提交物"));
    assert.ok(!parsed.questions[2].prompt.includes("平台记录"));
    assert.equal(parsed.deliverables.length, 3);
    assert.equal(parsed.parentSummary.length, 2);
  });

  it("requires a reflection question", () => {
    assert.throws(
      () => parseHomeworkMarkdown(lessonEightSample.replace("id: reflection; type: reflection", "id: q3; type: long_text")),
      /缺少学习心得/,
    );
  });

  it("rejects duplicate question ids", () => {
    assert.throws(
      () => parseHomeworkMarkdown(lessonEightSample.replace("id: q2; type: short_text_group", "id: q1; type: short_text_group")),
      /id 重复/,
    );
  });
});
