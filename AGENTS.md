

<skills_system priority="1">

## Available Skills

<!-- SKILLS_TABLE_START -->
<usage>
When users ask you to perform tasks, check if any of the available skills below can help complete the task more effectively. Skills provide specialized capabilities and domain knowledge.

How to use skills:
- Invoke: `npx openskills read <skill-name>` (run in your shell)
  - For multiple: `npx openskills read skill-one,skill-two`
- The skill content will load with detailed instructions on how to complete the task
- Base directory provided in output for resolving bundled resources (references/, scripts/, assets/)

Usage notes:
- Only use skills listed in <available_skills> below
- Do not invoke a skill that is already loaded in your context
- Each skill invocation is stateless
</usage>

<available_skills>

<skill>
<name>backend-dev</name>
<description>Implement Node.js backend services from API/interface requirements and database designs, and produce formal, standardized REST API documentation. Use when the user needs backend architecture and Node.js implementation based on given contracts and schemas, or wants complete, well-structured API docs.</description>
<location>project</location>
</skill>

<skill>
<name>database-design</name>
<description>Design high-quality relational database schemas from business workflows. Use when the user provides业务流程或功能需求并希望设计、评审或优化数据库模式（表结构、字段、主外键、约束、ER 图和设计文档），尤其是小程序或中小型业务系统。</description>
<location>project</location>
</skill>

<skill>
<name>frontend-design</name>
<description>Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Generates creative, polished code and UI design that avoids generic AI aesthetics.</description>
<location>project</location>
</skill>

<skill>
<name>frontend-dev</name>
<description>Design and implement frontend interfaces, especially uni-app mini-programs, and derive clear API requirements for backend services. Use when the user wants to build or refine frontend pages/flows (particularly uni-app projects) or needs interface requirement documents to guide backend development.</description>
<location>project</location>
</skill>

<skill>
<name>git-conventional-commits</name>
<description>Enforce Conventional Commits for git commit messages by analyzing changes, checking format, and suggesting compliant messages. Use when the user is about to commit code, asks for a commit message, or wants to review commit quality.</description>
<location>project</location>
</skill>

<skill>
<name>skill-creator</name>
<description>Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, update or optimize an existing skill, run evals to test a skill, benchmark skill performance with variance analysis, or optimize a skill's description for better triggering accuracy.</description>
<location>project</location>
</skill>

</available_skills>
<!-- SKILLS_TABLE_END -->

</skills_system>
