## 前端运行

```bash
# 克隆项目
git clone https://codeup.aliyun.com/zhaiweishi/MPlus/MPlusUi/assest-stock-ui/assest-ui-haidetiaosu.git

# 进入项目目录
cd assest-ui-haidetiaosu

# 安装依赖
npm install

# 启动服务
npm run dev

# 构建生产环境 
npm run build:prod

# 前端访问地址
https://assest.amcmj.com/index
```

## 系统模块

```
assest-ui-haidetiaosu
├── bin              // 前端打包运行代码
├── dist             // 打包后运行文件
├── html    
│    └── ie.html     // 浏览器版本过低显示页面       
├── node_modules     // 依赖包
├── public           // 公共文件
│    └── tinymce                                      // 文件编辑器插件
│    └── favicon.ico                                  // 系统图标
│    └── index.gif                                    // 多数据源
├── src
│    └── api         // 接口文件
│         └── analyse                                 // 资产分析接口 
│         └── assessment                              // 资产评估模型接口                    
│         └── assets                                  // 资产管理接口                 
│         └── case                                    // 调诉案件接口   
│         └── creditInvestigation                     // 人行征信接口  
│         └── details                                 // 案件详情接口  
│         └── finance                                 // 财务管理接口   
│         └── lawsuit                                 // 诉讼管理接口   
│         └── lawyer                                  // 签章信息接口   
│         └── message                                 // 站内消息接口 
│         └── miniProgram                             // 小程序接口 
│         └── monitor                                 // 调度日志接口 
│         └── note                                    // 短信管理接口 
│         └── report                                  // 档案管理接口 
│         └── risk                                    // 风控管理接口 
│         └── seat                                    // 坐席服务接口 
│         └── service                                 // 工单管理接口 
│         └── system                                  // 系统管理接口 
│         └── team                                    // 团队管理接口 
│         └── tool                                    // 组件管理接口
│         └── authentication.js                       // 对接第三方系统接口
│         └── login.js                                // 登录接口
│         └── menu.js                                 // 获取路由接口
├── assets
│     └── 401_images                                  // 401页面图片
│     └── 404_images                                  // 404页面
│     └── icons                                       // 系统图标库
│     └── images                                      // 
│     └── logo                                        // 401页面
│     └── styles                                      // 401页面
├── components       // 前端公共组件
├── directive        // 系统权限配置模块
├── layout           // 系统框架模块
│     └── components                                  // 系统框架组件
│     └── index.vue                                   // 系统框架主页面
├── plugins          // 系统插件
│     └── auth.js                                     // 系统用户验证插件
│     └── cache.js                                    // 系统缓存插件
│     └── download.js                                 // 系统下载插件
│     └── index.js                                    // 系统插件集成
│     └── modal.js                                    // 系统消息配置插件
│     └── tab.js                                      // 系统tab插件
├── router          // 路由插件
│     └── index.js                                    // 系统路由
├── store           // 状态管理
│     └── modules                                     // 状态管理
│     └── getters.js                                  // 状态管理获取
│     └── index.js                                    // 状态管理主页面
├── utils           // 自定义配置方法
├── views           // 系统页面
│     └── analyse                                     // 资产分析管理
│           └── assestShow                            // 资产分析页面 
│           └── business                              // 业务数据概览页面 
│           └── earnings                              // 收益分析页面 
│           └── moneyFlow                             // 现金流分析页面 
│           └── dataOverview                          // 催收情况页面 
│     └── approve                                     // 审批管理
│           └── caseApprove                           // 案件审批页面 
│     └── assessment                                  // 资产评估模型管理
│           └── caseApprove                           // 资产评估模型页面 
│     └── assets                                      // 资产分析页面
│           └── approve                               // 结清证明页面 
│           └── asset                                 // 资产接收页面 
│           └── assetSide                             // 项目管理页面 
│           └── caseManage                            // 资产分案页面 
│           └── importLog                             // 催收情况页面 
│           └── oftenTpl                              // 常用模板页面 
│           └── outsourcedStatement                   // 委案批次管理页面 
│           └── signature                             // 签章管理 
│           └── zcCaseManage                          // 资产台账页面 
│     └── case                                        // 案件管理页面
│           └── keepCase                              // 保全案件页面 
│           └── lawsuitCase                           // 调诉案件页面 
│           └── urgeCase                              // 催收案件页面 
│     └── assessment                                  // 资产评估模型管理
│           └── assessment                            // 资产评估模型页面 
│     └── caseDetails                                 // 案件详情页面
│     └── checkFilelist                               // 资料预览页面
│     └── creditInvestigation                         // 人行征信管理
│           └── creditReport                          // 人行征信页面
│     └── dataManage                                  // 档案管理
│           └── dataManage                            // 档案管理页面
│     └── error                                       // 错误页面
│     └── finance                                     // 财务管理页面
│           └── account                               // 账户管理页面 
│           └── belong                                // 案件还款明细页面 
│           └── checkbill                             // 银行流水对账页面 
│           └── historyReply                          // 批次还款信息页面 
│           └── settlementCenter                      // 佣金结算页面 
│           └── settlementSetting                     // 佣金结算设置页面 
│     └── lawsuit                                     // 诉讼管理
│           └── launch                                // 发起诉讼页面 
│           └── list                                  // 诉讼列表页面
│     └── message                                     // 消息管理
│           └── homeMessage                           // 首页消息页面 
│           └── sysMessage                            // 系统信息页面
│     └── miniProgram                                 // 小程序页面
│     └── monitor                                     // 调度任务页面
│     └── note                                        // 短信管理
│           └── automatic                             // 自动发送配置页面 
│           └── sendLogs                              // 发送日志页面
│           └── template                              // 模板管理页面 
│     └── redirect                                    // 路由映射页面
│     └── risk                                        // 风控管理页面
│           └── callLog                               // 录音日志页面 
│           └── downtask                              // 录音下载任务页面
│           └── foreignLog                            // 外访日志页面 
│           └── urgeLog                               // 催收日志页面 
│     └── seat                                        // 坐席管理页面
│           └── seatlist                              // 坐席列表页面 
│     └── service                                     // 工单管理页面
│           └── myWorkorder                           // 我的工单页面 
│           └── openCaseWork                          // 发起工单页面
│           └── workorder                             // 工单列表页面 
│     └── system                                      // 系统管理页面
│           └── config                                // 系统配置页面 
│           └── dept                                  // 部门管理页面
│           └── dict                                  // 工单列表页面 
│           └── exportLog                             // 导出日志页面 
│           └── legal                                 // 合规设置页面
│           └── logininfor                            // 登录日志页面 
│           └── menu                                  // 菜单管理页面 
│           └── notice                                // 站内公告页面
│           └── operlog                               // 操作日志页面 
│           └── post                                  // 岗位设置页面 
│           └── repayset                              // 还款设置页面 
│           └── role                                  // 权限管理页面
│           └── tactic                                // 策略设置页面 
│           └── template                              // 模板设置页面
│           └── user                                  // 用户管理页面 
│           └── verify                                // 审批设置页面 
│     └── team                                        // 机构管理页面
│           └── collectionlog                         // 机构报表页面 
│           └── components                            // 机构信息页面 
│           └── teamevaluate                          // 机构评价页面
│           └── teamlist                              // 机构列表 
│           └── teamlog                               // 机构操作日志
│     └── tool                                        // 组件管理页面
│     └── workExamine                                 // 决策管理页面
│           └── decisionService                       // 决策服务页面
│           └── parameter                             // 决策服参数页面 
│     └── FssoLogin.vue                               // 第三方对接页面
│     └── index.vue                                   // 主页面
│     └── login.vue                                   // 登录页
│     └── register.vue                                // 注册页
├── App.vue           // 初始化页面
├── main.js           // 初始化js
├── permission.js     // 权限初始化JS
├── settings.js       // 设置JS
├── vite   
├── .env.development  // 开发环境配置
├── .env.production   // 生产环境配置
├── .env.staging      // 脚手架环境
├── index.html        // 主页面
├── package.json      // 依赖包设置
├── vite.config.js    // vite设置
```
