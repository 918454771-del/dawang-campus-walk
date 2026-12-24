# 大旺漫游

以广东工商职业技术大学大旺校区为背景的学生视角 3D 漫游小游戏。由校园爱好者制作，场景比例、楼层、店铺间距、商品和价格按游戏需要近似设定。请以学校现场信息为准。

## 开始玩

使用支持 WebGL 2 的手机或电脑浏览器。手机左下角摇杆移动，右侧滑动转头，靠近物体后点互动。电脑单击游戏画面锁定鼠标，直接移动鼠标转头，按 Esc 释放。打开地图或互动窗口时会自动释放，关闭后再点一下画面即可恢复。也可按住鼠标拖动转头。WASD 移动，Shift 奔跑，E 互动，M 看地图，J 看手册，C 拍照。存档保存在当前浏览器，模拟消费不涉及真实支付。

试试从西南门向右去保安室、菜鸟驿站，再走到小宝美食街。面向店铺，从左到右依次是理发店、汉堡店、鸡米饭。楼内不通行，请从两侧外圈绕至校医室一面。从学生公寓 8 栋方向穿过尚雅园饭堂，沿路可到教学实训楼 4 栋。两座高层公寓内各有一块天井羽毛球场。点击地图里的“生活”可选择各店铺。

尚雅园一楼四个出入口分别通往 8 栋、实训楼 4 栋、学生公寓 3 栋和停车场。点击地图里的“饭堂”可选择 11 家档口，在游戏中点餐。档口与菜单在 dining.js 内配置。网址加 #from8 或 #from3 能从两个入口看店铺，#mixue 可直接到蜜雪冰城。

## 用 GitHub Pages 公开游戏

1. 解压源码包。请检查你希望公开的文件和授权范围。决定开源后，可在 [GitHub 新建仓库](https://github.com/new)，建议取名 dawang-campus，选择 Public。可在建库时选定项目许可证。
2. 使用 Add file → Upload files 上传解压出的全部文件，提交到 main。仓库根目录应该直接看到 index.html 和 three.js。不要仅上传压缩包，也不要多套一级文件夹。
3. 进入仓库 Settings → Pages。在 Build and deployment 下将 Source 设为 Deploy from a branch，选择 main 和 / (root)，再点 Save。
4. 发布完成后在 Pages 页面点 Visit site，复制游戏网址发给同学。用未登录的浏览器窗口检查是否能进游戏和打开地图。后续更新时可在原仓库替换改动过的文件。
5. 在游戏网址末尾加 #west、#meal、#dining、#street 或 #clinic，可分别从西南门、尚雅园入口、点餐窗口、西南门一侧店铺、校医室一侧店铺开始。

参考 [GitHub Pages 发布源设置](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) 和 [项目许可证指南](https://docs.github.com/zh/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)。

## 在电脑上测试或修改

本项目使用浏览器 ES 模块，静态文件已经齐全，不需要安装 npm 依赖。用任意本地静态服务器打开解压目录。例如已安装 Python 3 时，在该目录运行以下命令，再访问 http://127.0.0.1:8080/ 。直接双击 HTML 文件可能被浏览器限制。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

- plan.js 存放校区道路、建筑轮廓与部分楼层数据。
- living.js 绘制饭堂和生活街区，顶部的 stalls 数组控制店铺名称、位置及模拟菜单。
- campus.js 生成校园其余建筑、植被、球场和碰撞体。
- game.js 负责交互、控制与存档，map.js 负责地图与落点，navigate.js 负责步行导航。
- scene.js、materials.js、audio.js、icons.js 负责渲染、材质、音效和图标。

## 许可证说明

three.js r170 随包附有原作者的 MIT 许可文本 three.LICENSE.txt，请保留它。项目其余代码的许可证由发布者决定，本压缩包没有替发布者作出授权。若希望其他人可自由修改和再发布自己的代码，可考虑 MIT，并在仓库根目录添加相应的 LICENSE。请确认公开发布素材的授权情况。参考照片、账户信息和私人部署配置未随包分发。
