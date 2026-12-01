# EffiLife v3

面向个人持续生活管理，以时间和事件两条主线关联实际行动，保留主题计划、进展日志与零散待办的独立价值。

第一轮体验优化范围、逐项处理与验证见 [HTML 实施与验收](docs/round-1-plan.html)；原始反馈与用户更正继续保留。v3.1.0 包含类别继承、更多管理、记录与时钟、结构拖动和主题高级外观，完整交付证据由 `docs/releases/3.1.0-acceptance.json` 记录。

目前可从总览进入行动历史、个人每周回顾、习惯打卡和截至今天的待办清单。顶栏铃铛提供待办提醒。[使用指南](docs/user-guide.html)列出操作入口。[产品迭代目录](docs/progress/iterations/路线.html)按版本保留设计、测试和验收资料。

## 开发与验证

在仓库根执行：

```bash
python3 v3/scripts/run.py npm ci
python3 v3/scripts/run.py npm run dev
python3 v3/scripts/run.py npm run verify
```

首次执行从 Node 官方源下载并校验独立工具链，存放 v3/.tools/，不改系统 Node。npm ci 使用锁文件及完整性校验；安装入口内置 Python HTTPS 转发，适配本工作站的网络。开发入口为 http://127.0.0.1:3420。

首次准备浏览器测试时执行 `python3 v3/scripts/install-browser.py`。verify 依次运行领域/存储测试、类型和版本检查、生产构建与真实 Chromium 测试。测试会重新建立 test-results，请先保存需要留存的原生验收结果。

## Linux 桌面构建

下列准备流程适用于当前 Ubuntu x86_64 工作站；工具和 SDK 仅写入 v3/，不执行系统软件包安装。

```bash
python3 v3/scripts/install-rust.py
python3 v3/scripts/install-native-sdk.py
python3 v3/scripts/native.py info
python3 v3/scripts/native.py tauri build --debug --no-bundle
python3 v3/tests/native/webkit_smoke.py
```

debug 程序位于 `.cache/native-target/debug/effilife-desktop`。生产 Linux 包使用 `python3 v3/scripts/native.py tauri build --bundles deb`，产物位于 `.cache/native-target/release/bundle/deb/`。本地 SDK 是构建/验收环境；安装目标机仍需要包中声明的 GTK/WebKit 系统依赖。

实际 Tauri 窗口测试另外使用固定的原生驱动：

```bash
python3 v3/scripts/install-native-driver.py
python3 v3/tests/native/desktop_smoke.py
```

安装位置自动使用当前项目的 v3/.tools/tauri-driver；固定版本见 toolchain.json。测试使用独立数据目录、Xvfb 与软件渲染。以 root 运行时仅测试进程关闭 WebKit 的 Linux 进程沙箱，不能据此宣称操作系统沙箱验收通过。实际已通过的范围见阶段记录，Windows/macOS/移动端尚未实测。

版本事实源是 VERSION，更新列表见 CHANGELOG.md。实现计划见 docs/implementation-plan.md；阶段证据和当前限制记录在 docs/progress/。旧版代码保留在仓库其他目录，新版后续工作统一在本目录进行。

## 验收交付

当前迭代为 v3.1.0 第一轮体验优化，承接 v3.0.1 的正确性修复与 3.0.2 的跨换行构建修复；v3.0.0 的长期数据可靠性结论已修正。[HTML 使用指南](docs/user-guide.html)覆盖完整产品动线；[独立审查修复记录](docs/progress/0011-independent-review.md)列出逐项结果、实际通过范围及平台边界。

准备好上述工具链后，按以下顺序重建交付：

```bash
python3 v3/scripts/run.py npm run verify
python3 v3/scripts/native.py tauri build --bundles deb
dpkg-deb -x v3/.cache/native-target/release/bundle/deb/EffiLife_3.1.0_amd64.deb v3/.cache/desktop-package-3.1.0
python3 v3/tests/native/desktop_smoke.py v3/.cache/desktop-package-3.1.0/usr/bin/effilife-desktop
python3 v3/tests/native/webkit_smoke.py
python3 v3/scripts/run.py node scripts/build-examples.mjs
python3 v3/scripts/package-delivery.py
```

打包前提交全部 v3 改动。交付工具核对版本、包内实际程序 SHA-256 与原生验收结果、生产入口与 WebKit 结果；把安装包、前端、指南、示例、依赖许可和逐文件校验和一起保存至 `.cache/delivery/`。每个提交的交付目录与 ZIP 不覆盖，ZIP 完成后再次校验全部文件。它不上传或公开发布产物。

本机关键里程碑的 ZIP 与配套 SHA-256 校验文件可长期留在 `v3/backups/`。对应迭代验收目录记录文件名、校验值和打包提交，远端版本标签指向通过验收的主线提交。清理构建缓存后仍可核验留存包。

解开交付 ZIP 后，先阅读 `docs/user-guide.html`。浏览器预览可在解压目录执行 `python3 -m http.server 3420 --bind 127.0.0.1 --directory web`，再访问 `http://127.0.0.1:3420`；不要直接以 file:// 打开前端。源码与长期验证记录以仓库提交为准。


扩展中继源位于 public/extension-frame.js。修改后运行 `python3 v3/scripts/run.py npm run sync:frame`，一起提交生成的 HTML 与 Tauri CSP；构建会检查内容哈希，拒绝遗漏更新。导入处理预算集中于 shared/import-budgets.json，平台适配器也可传入预算；默认输入 64 MiB、单条解压 32 MiB、累计解压 128 MiB。该限制是本次对旧无限制导入约定的明确修订，不改变包格式。
