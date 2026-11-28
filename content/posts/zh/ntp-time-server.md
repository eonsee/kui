## 1.下载安装
- [Meinberg NTP官网下载地址（点击直达）](https://www.meinbergglobal.com/english/sw/ntp.htm)

- [NetTime 官方下载地址（点击直达）](https://timesynctool.com/)

## 2.安装要求

Meinberg NTP 作为主时间服务器

## 3.主时间服务器操作流程：

### 3.1 安装Meinberg NTP 时间服务器同步工具

### 3.2 设置时间源服务器地址并勾选必须选项
```cmd
ntp.aliyun.com,ntp.ntsc.ac.cn
```
勾选Use fast initial sync mode (iburst)、
勾选Add local clock as a last resort reference → Next 完成安装

### 3.3 配置安装目录下的`ntp.conf`文件（安装完成会默认打开）
直接复制粘贴一下内容，但需注意driftfile 需要根据实际文件位置修改即可

```cmd
# 直接复制粘贴以下内容替换默认文件
server ntp.aliyun.com iburst minpoll 6 maxpoll 8
server ntp.ntsc.ac.cn iburst minpoll 6 maxpoll 8

server 127.127.1.0
fudge 127.127.1.0 stratum 12

# 此处根据默认文件里的位置复制到此处替换即可
driftfile "D:\DeskApp\NTP\etc\ntp.drift

restrict default noquery nopeer nomodify notrap
restrict -6 default noquery nopeer nomodify notrap

restrict 127.0.0.1
restrict -6 ::1

#允许同局域网网段访问，两台电脑同路由器
restrict 192.168.0.0 mask 255.255.0.0 nomodify notrap

```

### 3.4 配置防火墙允许放行内网 UDP 123端口入站访问
- 快捷键 Win+R 打开运行窗口，输入 `wf.msc`命令，点击确定

- 在高级安全设置中左侧选择“入站规则”，右侧“新建规则”

- 端口→UDP，特定本地端口填`123`→允许连接→全部配置文件→名称`NTP‑UDP123`，完成

- 上述设置完后在本机中测试以下命令，`Win+R`打开运行窗口执行 `cmd` 命令
  ```java
  # 执行命令有输出即可
  netstat -ano | findstr 123
  ```

  ```java
  # 执行该命令能看到带 * 号有效的时间源被选中，代表服务正常运行
  ntpq -p
  ```

- `cmd`执行以下命令查看本机ip,并保存记录ip地址供客户端同步时间使用

  ```
  ipconfig
  ```

## 4.客户端操作步骤

### 4.1 使用ping检查主服务ip是否连通

```
# 具体ip请替换
ping 192.168.1.52
```
### 4.2 客户端安装NetTime时间同步工具（需记住安装位置）

  可以通过主服务器电脑（第3步）远程进入客户端并安装NetTime

### 4.3 配置主服务器IP并同步时间

- 保留一项时间服务地址，并将地址修改为具体主服务器IP（例）：`192.168.1.52`
- 不勾选框中的两项，其他信息默认，然后点击OK 退回到主页面左下角` “Update Now” `更新
  若看到 status 是 `Good` 代表同步连接成功,然后右下角 `Close` 关闭

### 4.4 设置开机自启动运行（重点必做）
- 先找到刚刚NetTime工具安装的根目录位置（默认位置：C:\Program Files (x86)\NetTime\xxx），选择exe运行的程序鼠标右键创建一个快捷方式并放到桌面（有两个exe程序建议全部都创建快捷方式）

- `Win + R` 开启命令运行窗口

- 输入：`shell:startup` 进入启动目录

- 将桌面的两个同步程序的exe快捷方式剪切到这个“启动”文件夹中即可
