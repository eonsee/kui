每次新建项目，README 总是最后才写的那个文件。要么从旧项目里复制一段改改，要么随便写两行先占个位，结果仓库 star 数为零、别人点进来一脸茫然。这不是写作能力的问题，而是 README 的结构、排版、信息密度都需要花心思设计，而大多数开发者更愿意把时间花在代码上。

`readme-doc-skill` 就是用来解决这件事的。它是一个遵循 [Agent Skills](https://agentskills.io/) 开放标准的 AI 技能包，安装到 TRAE、Claude Code、Codex CLI 或 Kimi Code 后，只需一句话就能让 AI 按照统一格式生成完整的 README 文档——从项目简介到安装部署，从技术栈到许可证书，一章不落。

## 这个 Skill 解决什么问题

写过 README 的人大概都遇到过这些情况：

- 技术栈信息散落在 `pom.xml`、`package.json` 各处，写文档时还得回头翻
- 安装步骤写到一半发现漏了数据库初始化，补上去后编号全乱了
- 不同项目的 README 风格不统一，团队协作时谁也不服谁的格式
- 新人接手项目，README 里只有一句 "TODO"

`readme-doc-skill` 把 README 的撰写规范固化成了一套技能指令。AI 加载这个技能后，会主动收集项目信息（名称、技术栈、仓库地址、部署方式等），然后按照预定义的章节结构逐节填充内容，最后输出一份格式统一的 Markdown 文件。

## 文档长什么样

生成的 README 采用 emoji 分节 + 表格 + 代码块的结构，一共 8 个章节：

| 章节     | 内容                           | 示例                                    |
| -------- | ------------------------------ | --------------------------------------- |
| 关于项目 | 一段话说明项目定位和核心功能   | "MyProject 是一个轻量级任务管理系统..." |
| 源码下载 | 表格列出多版本仓库地址         | 名称 / 说明 / 链接三列                  |
| 软件架构 | 技术栈表格 + 依赖清单 + 目录树 | 前后端分列展示                          |
| 安装部署 | git clone + 编号步骤 + 代码块  | 每步配具体命令                          |
| 在线体验 | 演示地址链接                   | 免注册入口 + 后台入口                   |
| 演示界面 | 截图展示                       | Markdown 图片语法                       |
| 许可证书 | 开源协议声明                   | MIT / Apache 2.0                        |

这种格式参考了 Gitee 和 GitHub 上高赞项目的 README 风格，视觉上清晰、信息密度高，开发者扫一眼就能找到自己需要的部分。

## 装到哪个工具里都能用

`readme-doc-skill` 的核心就是一个 `SKILL.md` 文件，遵循 Agent Skills 开放标准。这意味着只要你的 AI 编程工具支持这个标准，丢进去就能用。目前测试通过的工具包括：

- **TRAE IDE** — 支持项目级 `.trae/skills/`、全局级 `~/.trae-cn/skills`、界面导入三种方式
- **Claude Code** — 支持 `~/.claude/skills/` 个人级和 `.claude/skills/` 项目级，实时变更检测
- **OpenAI Codex CLI** — 通过 `AGENTS.md` 引用或 `.agents/skills/` 目录加载
- **Kimi Code CLI** — 支持 `~/.kimi-code/skills/` 用户级和 `.agents/skills/` 共享目录

如果你同时用多个工具，推荐把 `SKILL.md` 放到项目的 `.agents/skills/readme-doc-skill/` 目录下。TRAE、Claude Code、Kimi Code 都会自动扫描这个目录，一份文件三个工具共享。

## 三步装好

以最通用的 `.agents/skills/` 方式为例：

```bash
# 1. 克隆仓库
git clone https://gitee.com/mayekun/readme-doc-skil.git

# 2. 在你的项目中创建技能目录
mkdir -p .agents/skills/readme-doc-skill

# 3. 复制技能文件
cp readme-doc-skil/SKILL.md .agents/skills/readme-doc-skill/SKILL.md
```

如果你用的是 TRAE，还需要去 **设置 > 技能与命令 > 导入设置** 里打开"启用 .agents 技能目录"开关。其他工具无需额外配置，放进去就行。

装好之后，在 AI 对话里说一句"帮我生成 README"，或者直接用斜杠命令 `/readme-doc-skill`（Claude Code）和 `/skill:readme-doc-skill`（Kimi Code），AI 就会按照技能里定义的结构开始工作。

## 实际效果

假设你有一个 Spring Boot 项目，对 AI 说"帮我为这个项目生成 README"，你会得到类似这样的输出：

````markdown
# TaskFlow v1.2

#### 基于 Spring Boot 的轻量级任务管理系统

### 🔖关于 TaskFlow

TaskFlow 是一个轻量级任务管理系统，支持任务创建、分配、跟踪和统计等功能，
集成 Spring Boot + MyBatis-Plus + MySQL；提供 RESTful API 和 Web 界面。

**重点：** 持续开发中......

### 🐙源码下载

| 名称 | 说明 | 地址 |
|---|---|---|
| TaskFlow | 主仓库 | [https://gitee.com/user/taskflow](https://gitee.com/user/taskflow) |

### 🎃软件架构

#### 1）技术栈

| 后端 | 前端 |
|---|---|
| Spring Boot + MyBatis-Plus + MySQL | Vue3 + Element Plus + Axios |

`Spring Boot + MyBatis-Plus + MySQL + Vue3 + Element Plus`

### 💻安装部署

- 下载项目

```
git clone https://gitee.com/user/taskflow.git
```

- 启动流程

1. 创建数据库并导入 SQL；

2. 修改 `application.yml` 中数据库配置；

3. 启动 Spring Boot 应用；

### 📑许可证书

本项目基于 [MIT](LICENSE) 协议许可，可用于个人学习与商业使用。**重点**：项目代码完全开源。
````

AI 会根据你项目的实际情况填充内容，技术栈从依赖文件中提取，目录结构从文件树生成，部署步骤结合项目的构建方式推导。你只需要检查和微调。

## SKILL.md 里面写了什么

整个技能的核心就是一个 Markdown 文件，开头是 YAML frontmatter，声明技能名称和描述：

```yaml
---
name: readme-doc-skill
description: >
  通用项目 README 文档生成技能。当用户请求创建 README、项目说明文档、
  仓库文档时触发。基于 emoji 分节 + 表格 + 代码块的结构化 Markdown 格式。
  兼容 TRAE、Claude Code、Codex CLI、Kimi Code 等 AI 编程工具。
---
```

后面的正文分为几个部分：触发场景定义（什么情况下 AI 该用这个技能）、文档结构说明（8 个章节的排列顺序）、各章节撰写规范（每节该写什么、用什么格式）、格式约定（emoji 前缀、表格用法、代码块规则）、一份可直接填写的空白模板、以及生成后的质量检查清单。

AI 在加载技能后，会先扫描这些描述判断是否与当前任务相关。一旦确认相关，才会读取完整内容并按照其中的规范执行。这种按需加载机制不会在每个对话里都占用上下文窗口。

## 为什么不直接写个 Prompt

确实，你可以在每次对话里粘贴一段"请按照以下格式生成 README"的提示词。但这么做有几个麻烦：

- 每次开新对话都得重新粘贴
- Prompt 内容会持续占用上下文窗口，长对话时挤压其他信息
- 格式规范没法跨项目、跨团队统一
- 换个 AI 工具又得重新适配

技能包的好处在于它沉淀在文件里，跨项目复用、跨工具共享，团队成员拉取代码后自动获得相同的文档规范。`SKILL.md` 本身就是纯 Markdown，用 Git 管理版本，需要调整格式时改一行全团队生效。

## 拿来改改也行

这个技能采用 MIT 协议开源，代码毫无保留。如果你团队的 README 有特殊要求——比如必须包含 API 文档章节、需要中英双语、或者不用 emoji 风格——直接编辑 `SKILL.md` 里的章节定义和格式约定就行。技能文件本身就是一个普通 Markdown 文档，没有学习成本。

仓库地址：[https://gitee.com/mayekun/readme-doc-skil](https://gitee.com/mayekun/readme-doc-skil)

clone 下来，放到你的 `.agents/skills/` 目录，下次让 AI 写 README 的时候就会感受到区别。
