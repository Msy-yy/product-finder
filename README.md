# Unitree Product Finder

用于 GitHub Pages 的静态产品选型站。支持简体中文、English、Deutsch、Français、Español 和 Italiano。浏览、搜索、版本对比与 3D 展示都在浏览器内运行。

## 发布到已有仓库

1. 解压完整文件包，打开能看到 `index.html` 的目录。
2. 将目录中的全部内容复制到 GitHub Pages 已选的发布位置，包括 `.nojekyll` 和整个 `assets/`。保留仓库中与本站无关的文件。
3. 提交并 push 到发布分支。首次启用时，在仓库的 **Settings → Pages** 选择 **Deploy from a branch**，选发布分支及对应目录（例如 `main` 和 `/(root)`，或者 `/docs`）。
4. 在 Pages 显示的站点地址打开。首页、具体系列和具体版本均可直接分享链接。

## 本地预览

在解压后的目录启动静态服务器。

```sh
python3 -m http.server 8000
```

打开 <http://localhost:8000/>。使用 HTTP 预览可以加载 JSON 数据及 3D 模块。本项目无需安装前端依赖或运行构建命令。

## 维护

- `assets/catalog.json` 包含系列、销售版本和按宿主列出的配件。金额字段 `usd` 以美元计，`null` 表示询价。获得对客订货号后可填写 `orderCode`。
- `assets/strings.json` 的文本依次对应中文、英文、德语、法语、西班牙语、意大利语。客户订购条件随版本和配件保留。清单中的配件英文规格摘录在详情页单独标注。
- 3D 数据位于 `assets/models/`。销售版本绑定 `model` 表示该装配已核对，`base` 对应单独标注的本体参考。新增模型可由带完整网格的 URDF 或装配 STEP 转换成站内网格格式；写入 `model` 前需核对左右侧、手部、底盘、传感器和安装套件。
- 浏览器在当前设备上记住语言和各品类的对比选择。图片与 3D 资源随包提供，产品资料和视频链接指向外部来源。

第三方来源与许可见 [THIRD_PARTY.md](THIRD_PARTY.md)。
