Every time you start a new project, the README is always the last file to get written. You either copy a block from an old project and tweak it, or scribble two lines as a placeholder — and the result is a repository with zero stars and visitors who land on it with no clue what they're looking at. This isn't a matter of writing ability. A README's structure, layout, and information density all take deliberate design work, and most developers would rather spend that time on code.

`readme-doc-skill` exists to fix this. It's an AI skill package built on the [Agent Skills](https://agentskills.io/) open standard. Once installed in TRAE, Claude Code, Codex CLI, or Kimi Code, a single sentence is enough to have the AI generate a complete README in a consistent format — from project overview to installation and deployment, from tech stack to license, with no section left out.

## What This Skill Solves

Anyone who has written a README has probably run into these situations:

- Tech stack details are scattered across `pom.xml`, `package.json`, and everywhere else, so you have to go dig them up again when you sit down to write the docs
- You're halfway through the installation steps when you realize you forgot database initialization; you add it in and every number after it is now wrong
- READMEs across projects follow different styles, and when the team collaborates nobody agrees on the format
- A newcomer takes over a project and the README says nothing but "TODO"

`readme-doc-skill` codifies README writing conventions into a set of skill instructions. After loading the skill, the AI proactively gathers project information (name, tech stack, repository URL, deployment method, and so on), then fills in each section according to a predefined section structure, and finally outputs a Markdown file in a consistent format.

## What the Document Looks Like

The generated README uses a structure of emoji-delimited sections + tables + code blocks, with 8 sections in total:

| Section                    | Content                                                      | Example                                             |
| -------------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| About the Project          | A paragraph describing the project's positioning and core features | "MyProject is a lightweight task management system..." |
| Source Code                | A table listing repository URLs for each version             | Three columns: name / description / link            |
| Software Architecture      | Tech stack table + dependency list + directory tree          | Frontend and backend in separate columns            |
| Installation & Deployment  | git clone + numbered steps + code blocks                     | Each step paired with a concrete command            |
| Live Demo                  | Link to the demo address                                     | Registration-free entry + admin entry               |
| Screenshots                | Screenshot showcase                                          | Markdown image syntax                               |
| License                    | Open-source license statement                                | MIT / Apache 2.0                                    |

This format draws on the README style of highly upvoted projects on Gitee and GitHub: visually clear and information-dense, so developers can find the part they need at a glance.

## Works in Any Tool You Install It Into

The core of `readme-doc-skill` is a single `SKILL.md` file that follows the Agent Skills open standard. That means any AI coding tool that supports the standard can run it as soon as you drop it in. Tools tested so far:

- **TRAE IDE** — supports three approaches: project-level `.trae/skills/`, global `~/.trae-cn/skills`, or import through the UI
- **Claude Code** — supports personal-level `~/.claude/skills/` and project-level `.claude/skills/`, with live change detection
- **OpenAI Codex CLI** — loaded via a reference in `AGENTS.md` or a `.agents/skills/` directory
- **Kimi Code CLI** — supports user-level `~/.kimi-code/skills/` and the shared `.agents/skills/` directory

If you use several tools at once, the recommendation is to put `SKILL.md` under the project's `.agents/skills/readme-doc-skill/` directory. TRAE, Claude Code, and Kimi Code all scan that directory automatically, so one file is shared across all three.

## Three Steps to Install

Using the most universal `.agents/skills/` approach as an example:

```bash
# 1. Clone the repository
git clone https://gitee.com/mayekun/readme-doc-skil.git

# 2. Create the skill directory in your project
mkdir -p .agents/skills/readme-doc-skill

# 3. Copy the skill file
cp readme-doc-skil/SKILL.md .agents/skills/readme-doc-skill/SKILL.md
```

If you're using TRAE, you also need to go to **Settings > Skills & Commands > Import Settings** and turn on the "Enable .agents skill directory" toggle. Other tools need no extra configuration — just drop it in.

Once it's installed, just say "generate a README for me" in the AI chat, or use the slash commands directly — `/readme-doc-skill` (Claude Code) and `/skill:readme-doc-skill` (Kimi Code) — and the AI will start working according to the structure defined in the skill.

## In Practice

Suppose you have a Spring Boot project. Tell the AI "generate a README for this project" and you'll get output along these lines:

````markdown
# TaskFlow v1.2

#### A Lightweight Task Management System Built on Spring Boot

### 🔖About TaskFlow

TaskFlow is a lightweight task management system supporting task creation, assignment, tracking, and statistics.
It integrates Spring Boot + MyBatis-Plus + MySQL and provides a RESTful API and a web interface.

**Note:** actively under development......

### 🐙Source Code

| Name | Description | URL |
|---|---|---|
| TaskFlow | Main repository | [https://gitee.com/user/taskflow](https://gitee.com/user/taskflow) |

### 🎃Software Architecture

#### 1) Tech Stack

| Backend | Frontend |
|---|---|
| Spring Boot + MyBatis-Plus + MySQL | Vue3 + Element Plus + Axios |

`Spring Boot + MyBatis-Plus + MySQL + Vue3 + Element Plus`

### 💻Installation & Deployment

- Download the project

```
git clone https://gitee.com/user/taskflow.git
```

- Startup process

1. Create the database and import the SQL;

2. Modify the database configuration in `application.yml`;

3. Start the Spring Boot application;

### 📑License

This project is licensed under the [MIT](LICENSE) license and may be used for personal learning and commercial use. **Note**: the project code is fully open source.
````

The AI fills in the content based on the actual state of your project: the tech stack is extracted from dependency files, the directory structure is generated from the file tree, and the deployment steps are derived from the project's build method. All you have to do is review and fine-tune.

## What's Inside SKILL.md

The heart of the skill is a single Markdown file. It opens with YAML frontmatter declaring the skill's name and description:

```yaml
---
name: readme-doc-skill
description: >
  General-purpose project README generation skill. Triggered when the user asks
  to create a README, project documentation, or repository docs. Produces a structured
  Markdown format built from emoji-delimited sections + tables + code blocks.
  Compatible with AI coding tools such as TRAE, Claude Code, Codex CLI, and Kimi Code.
---
```

The body that follows is divided into several parts: trigger conditions (when the AI should use the skill), a description of the document structure (the order of the 8 sections), writing conventions for each section (what to write and in what format), formatting rules (emoji prefixes, table usage, code block rules), a blank template you can fill in directly, and a quality checklist for after generation.

After loading the skill, the AI first scans these descriptions to judge whether they're relevant to the current task. Only once relevance is confirmed does it read the full content and follow the conventions inside. This on-demand loading mechanism means the skill doesn't occupy context window space in every conversation.

## Why Not Just Write a Prompt

Sure, you can paste a "please generate a README in the following format" prompt into every conversation. But that comes with a few headaches:

- You have to paste it again every time you start a new conversation
- The prompt keeps occupying context window space, squeezing out other information in long conversations
- The formatting conventions can't be unified across projects or teams
- Switch to a different AI tool and you have to adapt it all over again

The advantage of a skill package is that it lives in a file: reusable across projects, shared across tools, and automatically giving every team member the same documentation conventions once they pull the code. `SKILL.md` is plain Markdown, versioned with Git — when the format needs adjusting, one line changed takes effect for the whole team.

## Fork It and Make It Your Own

This skill is open source under the MIT license, with nothing held back. If your team has special README requirements — say it must include an API documentation section, needs to be bilingual, or doesn't want the emoji style — just edit the section definitions and formatting rules in `SKILL.md`. The skill file is an ordinary Markdown document with no learning curve.

Repository: [https://gitee.com/mayekun/readme-doc-skil](https://gitee.com/mayekun/readme-doc-skil)

Clone it, drop it into your `.agents/skills/` directory, and the next time you ask an AI to write a README, you'll notice the difference.
