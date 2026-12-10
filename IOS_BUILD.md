# 构建和安装 ADEChinese iOS 版

## 从 GitHub Actions 下载

1. 在 fork 的默认分支包含 `.github/workflows/ios-build.yml` 后，进入 **Actions → Build iOS IPA → Run workflow**，选定分支并运行。推送 `v*` 标签也会触发构建。
2. 构建成功后打开该次运行，在 **Artifacts** 下载 `ADEChinese-unsigned`，解压得到 `ADEChinese-unsigned.ipa`。

工作流使用 Node 22 构建 `dist/`，再同步到 Capacitor 8 的 iOS 工程。原生依赖由 Swift Package Manager 解析，Xcode 在 macOS runner 上编译。生成的 IPA 需要在安装时签名。

## 在 Windows 上签名安装

- **Sideloadly**。安装官方 Windows 版本及其要求的 Apple 驱动，连接并信任 iPhone。在 Sideloadly 选中设备，导入 IPA，使用自己的 Apple 账户签名并安装。[Sideloadly 官方说明](https://sideloadly.io/)
- **AltStore Classic**。按 Windows 指南安装 AltServer 和手机上的 AltStore。保持 AltServer 可连接，在 iPhone 上将解压后的 IPA 导入 AltStore 的 **My Apps** 并签名安装。[AltStore Windows 指南](https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows)

按手机提示开启开发者模式或信任开发者。免费 Apple 账户的个人签名配置通常 7 天到期，请在到期前刷新。后续安装尽量使用相同的签名账户和有效 Bundle ID。项目预设 ID 为 `com.mushduck.ADEChinese`，签名工具可能会调整。换签名账户、改变 ID 或先卸载再安装前，请将存档导出到「文件」等 App 容器之外的位置。[Apple 开发者账户说明](https://developer.apple.com/help/account/basics/about-your-developer-account/)

## iPhone 15 Pro 真机验收

- 用 iOS 27.0.1 侧载安装。在飞行模式下首次打开，进入游戏并完成一次常规操作。
- 横屏、竖屏各操作一次，检查灵动岛和底部手势区域。确认游戏内列表可滚动、按钮可点击、支持拖拽的控件可使用。
- 保存一次进度，强制退出并重开，确认当前档位及进度保留。
- 从网页或 Electron 版导出一份存档，在 iOS 版用文本或文件导入。再试一次 iOS 版的复制导出和文件导出。文件导出时从系统分享面板选择「存储到文件」，并验证导出的文件可重新导入。

## 本地验证

在 Git 工作区中使用 Node 22.12 或更高的 22.x 版本和 npm。运行 `npm ci` 后，`npm run build:release` 生成网页产物，`npm run ios:sync` 重新构建并同步原生工程的网页资源。iOS 编译和 IPA 打包由 GitHub Actions 完成。
