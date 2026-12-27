# Tweaks

由 [hooweiwei](https://github.com/hooweiwei) 开发，采用 MIT 许可。[English](README.md)

![Tweaks](assets/preview.png)

根据英文设置组件和示例数据渲染的预览，实际布局随设备变化。

适用于 Paseo 0.22.4 及以上版本的桌面端与网页端。Paseo 插件在无沙箱环境中运行，安装前请先审阅源码。

```sh
paseo plugin add git:hooweiwei/tweaks
```

在 **设置 → 插件 → Tweaks** 调整选项。为兼容旧版配置，内部 ID 保留为 `paseo-plus`。已有本地版本时请勿重复安装。

- 终端默认内边距 14 px、行高 1.25 倍。可调整字重，或选用本机已安装的 JetBrains Maple Mono。
- 支持连续曲率圆角、隐藏描边、分别设置浅色和深色输入框背景。
- 粘贴图片时可在光标处插入文件名，例如 `[示意图.png]`。文件名是可编辑文本，移除附件不会同步删除文本。

偏好仅保存于当前设备。插件不读取终端内容，不上传图片。发送消息时，文件名会随正文和附件由 Paseo 交给所选服务商。桌面样式及终端实例依赖 Paseo 当前实现，升级后可能需要适配。若旧终端排版没有刷新，请新建终端。移动端暂不支持。

感谢 Chat Polish 和 Tree Sidebar。具体来源和许可见[第三方声明](THIRD_PARTY_NOTICES.md)。
