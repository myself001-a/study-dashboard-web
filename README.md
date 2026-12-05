智学迹 AI · 个人学习习惯分析仪盘表
一个把“打卡记录”和“大模型分析”接起来的个人学习工具。用户在这里创建学习项目、按开始/结束计时打卡，系统把打卡数据汇总成图表，再交给 AI 生成学习习惯诊断和下一阶段的学习计划建议。

前端仓库：https://github.com/myself001-a/study-dashboard-web

后端仓库：https://github.com/myself001-a/study-dashboard-api

功能概览

账号与个人资料：注册时账号、密码、手机号必填，昵称和学习目标可选，允许同名注册；密码输入框支持小眼睛切换可见；登录后可点头像或昵称打开个人设置，修改头像、昵称、学习目标、密码（需输入旧密码）和手机号（脱敏显示，修改需输入原手机号并校验格式）。

卡与计时：支持学习项目的增删改查和分类管理；打卡采用“开始—结束”计时模式，结束后自动结算时长写入记录；刷新页面计时不丢失；未停止的项目跨天会自动结算，避免挂机产生离谱时长。

数据仪表盘：统计卡片展示今日学习时长、连续打卡、目标达标率和 AI 专注度评分；周趋势图支持折线/柱状切换、上一周/下一周切换、分钟/小时单位切换，今日数据高亮显示，图表下方给出与上周的环比；科目占比支持“占学习总时长”和“占全周 168 小时”两种口径切换；打卡列表固定高度、内部滚动。

AI 诊断：每日首次进入网站自动生成一次学习诊断并标注生成时间，之后可通过按钮手动更新；结果以逐字或逐条的打字机效果呈现，底部始终显示本次建议的更新时间；若某次打卡实际时长达到目标的两倍及以上，诊断会指出这可能是不合理时长并给出排查建议。

AI 规划：以提示图卡片代替硬编码的预设对话，点击后弹窗演示气泡逐个弹出，确认后可直接开始对话；输入限制 200 字并实时计数；对话记录落库，切换页面和刷新页面都不会丢失；左侧栏“AI 目标规划师”下方可展开历史记录，点击可定位到对应消息。

技术栈
层	选型
前端	Vue 3（<script setup>）、Pinia、Vue Router、Tailwind CSS、ECharts、FontAwesome、DiceBear
后端	Spring Boot、MyBatis-Plus、Lombok
数据库	MySQL 8
AI	火山方舟（豆包大模型 Doubao-Seed-2.1-lite，通过推理接入点调用）
部署	前端 GitHub Pages，后端魔搭社区，数据库 Aiven
目录结构
以下为前端仓库的主要结构，组件按“布局 / 仪表盘模块 / 页面”三层拆分，改哪个模块就找对应文件：

├── study-dashboard-web/                 # 前端仓库
│   ├── src/
│   │   ├── main.js                      # 入口文件
│   │   ├── App.vue                      # 根组件（整体布局框架）
│   │   ├── assets/
│   │   │   └── styles/
│   │   │       └── main.css             # 全局样式：AI 极光渐变、渐变边框、呼吸灯动画
│   │   ├── stores/
│   │   │   └── studyStore.js            # 核心状态：用户/任务/统计/计时/AI报告/聊天记录/分类
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── SidebarNav.vue       # 左侧导航 + 对话历史
│   │   │   │   ├── HeaderBar.vue        # 顶部栏 + 实时学习指示器
│   │   │   │   └── UserSettingsModal.vue# 个人设置弹窗（头像/昵称/密码/手机号）
│   │   │   └── dashboard/
│   │   │       ├── StatCards.vue        # 顶部四个统计卡片
│   │   │       ├── CheckinTimerCard.vue # 今日计时打卡列表（固定高度、内部滚动）
│   │   │       ├── AiDiagnosisCard.vue  # AI 诊断卡片（打字机 + 更新时间）
│   │   │       ├── TrendChartCard.vue   # 周趋势图（折线/柱状、周次、单位、今日高亮）
│   │   │       └── SubjectPieCard.vue   # 科目占比饼图（占学习时长/占全周 168h）
│   │   └── views/
│   │       ├── LoginView.vue            # 登录 / 注册（密码小眼睛、手机号校验）
│   │       ├── DashboardView.vue        # 数据仪表盘（组装上述五张卡片）
│   │       ├── TaskManagerView.vue      # 打卡项目管理（增删改查、分类、时长校验）
│   │       └── AiCoachView.vue          # AI 目标规划师（提示图弹窗、200 字限制、对话）
│   └── README.md
│
└── study-dashboard-api/                 # 后端仓库
    ├── src/main/java/com/study/dashboard/
    │   ├── controller/
    │   │   ├── AuthController.java      # 注册 / 登录
    │   │   ├── CheckinController.java   # 开始 / 结束打卡、进行中会话
    │   │   ├── DashboardController.java # 仪表盘聚合数据（含今日 AI 报告）
    │   │   ├── AiController.java        # AI 诊断、AI 规划对话与历史
    │   │   ├── TaskController.java      # 打卡项目增删改查
    │   │   ├── UserController.java      # 资料 / 密码 / 手机号修改
    │   │   └── CategoryController.java  # 自定义分类
    │   ├── service/
    │   │   ├── AiAnalysisService.java   # 每日诊断生成、报告组装、异常时长规则
    │   │   └── DoubaoAiService.java     # 火山方舟 API 调用封装
    │   ├── mapper/                      # MyBatis-Plus Mapper 接口
    │   ├── entity/                      # 实体类：SysUser / StudyTask / CheckinRecord /
    │   │                                # AiAnalysisReport / CheckinSession / StudyCategory / AiChatMessage
    │   └── StudyDashboardApplication.java
    ├── src/main/resources/
    │   └── application.yml              # 数据库与豆包接入配置（密钥通过环境变量注入）
    └── README.md
后端按 Controller / Service / Mapper / Entity 分层，主要文件包括 AuthController、CheckinController、DashboardController、AiController、TaskController、UserController、CategoryController、AiAnalysisService、DoubaoAiService，以及 SysUser、StudyTask、CheckinRecord、AiAnalysisReport、CheckinSession、StudyCategory、AiChatMessage 等实体。

本地运行
1. 准备数据库
在 MySQL 中创建库 ai_study_dashboard，然后按顺序执行仓库中的建表与迁移脚本（脚本位于后端仓库的 SQL 目录，或在项目根目录的 SQL 文件夹中，以实际文件名为准）：

sql
CREATE DATABASE IF NOT EXISTS ai_study_dashboard
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
需要执行的核心脚本包括：sys_user、study_task、checkin_record、ai_analysis_report 四张基础表，以及后续增强用到的 checkin_session（进行中会话）、study_category（自定义分类）、ai_chat_message（AI 对话记录）。另外还有两处结构变更需要注意：

sql
-- 用户表补充手机号和头像，允许同名注册
ALTER TABLE sys_user ADD COLUMN phone  varchar(20)  DEFAULT NULL COMMENT '手机号' AFTER study_goal;
ALTER TABLE sys_user ADD COLUMN avatar varchar(255) DEFAULT NULL COMMENT '头像' AFTER phone;
ALTER TABLE sys_user DROP INDEX uk_username;

-- 分类名称前端限制 50 字，字段长度需同步，否则插入会报错
ALTER TABLE study_category MODIFY COLUMN `name` varchar(50) NOT NULL COMMENT '分类名称';
脚本大多做了幂等处理（CREATE TABLE IF NOT EXISTS、information_schema 判断后再 ALTER），重复执行不会报错，但 DROP INDEX 在索引已不存在时会报错，可忽略。

2. 启动后端
修改后端 src/main/resources/application.yml 中的数据库连接与模型配置：

yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/ai_study_dashboard?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
    username: your_username
    password: your_password

doubao:
  base-url: https://ark.cn-beijing.volces.com/api/v3/chat/completions
  api-key: your_api_key
  model: ep-xxxxxxxxxxxx        # 填火山方舟控制台的推理接入点 ID
然后在后端项目根目录执行：

bash
mvn clean compile
mvn spring-boot:run
默认端口为 8080。若前端请求地址不同，请同步修改前端 store 中的 API_BASE。

3. 启动前端
bash
cd study-dashboard-web
npm install
npm run serve
启动后访问控制台提示的地址（通常是 http://localhost:8081）。开发阶段若遇到跨域，可在后端加 @CrossOrigin 或配置全局 CORS，也可以在 vue.config.js 中配置代理。

AI 接入说明
项目中的 AI 能力全部由后端调用，前端不接触 API Key。接入火山方舟的步骤是：在方舟控制台创建推理接入点，拿到形如 ep- 开头的接入点 ID，连同 API Key 一起写进后端配置。model 字段建议填写接入点 ID 而不是裸模型名，新版方舟对裸模型名的兼容性不稳定，容易出现模型找不到的错误。

AI 诊断的 Prompt 要求模型严格输出结构化 JSON（评分、亮点、问题、建议四部分），并写入了“实际时长达到目标两倍即为异常”的规则，避免模型把忘记停止计时产生的超长时长当成优点表扬。AI 规划对话则要求模型返回回复内容和推荐任务列表，后端解析后落库，前端可回放。

部署说明
前端：推送到 GitHub 后，在仓库 Settings → Pages 中选择分支和目录发布即可。注意 Vue Router 若使用 history 模式，GitHub Pages 刷新子路由会 404，需要配置 404 回退或改用 hash 模式。

后端：使用魔搭社区拉取 GitHub 仓库代码进行部署，数据库地址、账号密码、方舟 API Key 和接入点 ID 全部通过平台的环境变量注入，不写进代码和配置文件。仓库是公开的，密钥随代码提交等于泄露。

数据库：使用 Aiven 托管的 MySQL 实例，创建后把连接串、端口、用户名、密码填入后端的环境变量。云上数据库通常要求白名单，需要把后端部署环境的出口 IP 加进去。

常见问题排查
AI 功能没有反应：先看浏览器 Network 里 /api/ai/analyze 或 /api/ai/chat 的返回体，有 msg 就看 msg；再看后端控制台日志，正常情况下会打印 AI诊断报告生成成功 或 对话已落库，失败时会打印具体错误；也可以直接用 curl 打接口绕开前端：

bash
curl -X POST http://localhost:8080/api/ai/analyze -H "Content-Type: application/json" -d "{\"userId\":1}"
常见原因是 API Key 无效、model 填了裸模型名而不是 ep- 接入点、或者后端没有重启导致跑的还是旧代码。

对话记录没有写进数据库：多半是后端没重启，新加的实体和 Mapper 没被加载；其次是建表语句执行在了别的库。用 SHOW TABLES LIKE 'ai_chat_message' 和 SELECT * FROM ai_chat_message ORDER BY id DESC LIMIT 5 确认一下，再对着日志里“对话已落库”或“对话落库失败”的提示判断。

刷新后计时丢失：前端依赖 localStorage 保存的会话与后端 checkin_session 表对账，如果后端会话接口没通，刷新后就只能读到本地状态而无法结算。检查 /api/checkin/session 相关接口是否正常返回。

图表刷新后空白：ECharts 需要在容器尺寸就绪后初始化，并在数据更新后调用 resize()。如果自行改动过组件，注意保留 nextTick 初始化和数据更新后的重绘逻辑。

制作说明与 AI 协作
项目原型阶段在 Arena AI 中完成，模型为 Gemini-3.8-flash-high，用对话方式确定页面结构、视觉风格和数据表设计，并生成初版前后端代码；后续的功能修复、漏洞处理和数据库补充在 Trae 中完成，依据工作区中的问题清单逐条定位修改。前端技术栈为 Vue 3、Pinia、Vue Router、Tailwind CSS、FontAwesome、DiceBear 和 ECharts，后端为 Spring Boot 加 MyBatis-Plus，数据库为 MySQL，AI 能力通过火山方舟接入。代码托管在 GitHub，前端经 GitHub Pages 发布，后端部署在魔搭社区，数据库部署在 Aiven。

更完整的迭代过程（每轮发现的问题、给 AI 的提示词、AI 的输出、我的判断与取舍）整理在课程实验报告的补充材料中，仓库内也保留了问题清单文档供参考。

已知不足与后续计划
密码目前是明文比较，没有引入 BCrypt，接口也没有接入 JWT 或 Spring Security，这是课程作业阶段的取舍，真实产品中必须补上。AI 调用缺少超时重试和缓存，外部服务不稳定时体验会受影响。移动端适配只做了基础适配，窄屏下的布局和触控还可以继续优化。分类删除没有检查是否被任务引用，后续需要加约束或迁移策略。计划中的改进包括引入 Spring Security 与 BCrypt、增加全局异常处理与参数校验、为 AI 调用加重试与降级文案、支持学习报告导出、以及用 Docker Compose 一键启动前后端与数据库。
