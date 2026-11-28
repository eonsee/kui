> 适用对象：第一次接触 MQTT 的开发者
> 阅读时间：10 分钟
> 配套项目：zhitan-ems-mini 能源管理系统

---

## 一、MQTT 是什么？

**MQTT（Message Queuing Telemetry Transport）**：一种**轻量级的物联网通信协议**。

### 生活类比

| 微信群 | MQTT |
|-------|------|
| 微信 App | MQTT 客户端（设备/传感器） |
| 微信服务器 | MQTT Broker（代理服务器） |
| 群名 | Topic（主题） |
| 发消息 | Publish（发布） |
| 群里看消息 | Subscribe（订阅） |

**核心区别**：MQTT 跑在**设备上**（电表、传感器），微信跑在**人手机上**。

---

## 二、为什么 IoT 都用 MQTT？

| 协议 | 适合场景 | 缺点 |
|------|---------|------|
| HTTP | 浏览器访问网站 | 每次请求要重新连，太耗电 |
| WebSocket | 双向通信 | 还是重 |
| **MQTT** ⭐ | 设备上报数据 | 防火墙有时挡 |
| CoAP | 极简设备 | 生态小 |

MQTT 专为**小数据、低带宽、不稳定网络**设计，典型场景：
- 4G 物联网卡（流量贵）
- 电池供电的传感器（省电）
- 网络不好的工厂车间

---

## 三、MQTT 工作原理

### 三个核心角色

```
         ┌─────────────────┐
         │   MQTT Broker   │   ← 代理服务器（中间人）
         │  （消息中转站）   │
         └────────┬────────┘
                  │
       ┌──────────┼──────────┐
       │          │          │
       ▼          ▼          ▼
   Publisher   Publisher   Subscriber
   (电表)      (温度计)     (你的后端)
   "发数据"    "发数据"     "收数据"
```

### 两种工作模式

| 模式 | 通俗解释 | 适用场景 |
|------|---------|---------|
| **Pub/Sub**（订阅发布） | 微信公众号，发了谁订阅谁收 | 设备主动上报数据 ⭐ |
| **Request/Response** | 发个问题，等回答 | 设备接收控制指令 |

> IoT 场景 **99% 用 Pub/Sub**。

---

## 四、MQTT 数据长啥样？

### 一条最简单的消息

```json
{
  "deviceCode": "DL_001",
  "voltage": 220.1,
  "current": 12.5,
  "power": 2.75,
  "time": "2026-06-29T10:00:00Z"
}
```

### 数据流转

```
设备 → 发送到 Topic:  device/ems/DL_001/data
     ↓
Broker（中间人）
     ↓
后端订阅了 Topic:  device/ems/+/data
（+ 是通配符，能匹配 DL_001/DL_002/...）
     ↓
后端收到数据 → 写入 InfluxDB
```

### Topic 命名规范（项目常用）

```
device/{产品key}/{设备编码}/{数据类型}
  ↓        ↓           ↓          ↓
device   ems         DL_001     data/property/event
```

---

## 五、MQTT 三大特色

### 1. QoS（服务质量）—— 消息保证级别

| 等级 | 名称 | 保证 | 场景 |
|------|------|------|------|
| **QoS 0** | 最多一次 | 发完不管，丢了拉倒 | 心跳、不重要数据 |
| **QoS 1** | 至少一次 | 对方必须收到，可能重复 | 电表读数 ⭐ |
| **QoS 2** | 恰好一次 | 严格不丢不重 | 付费指令、关键控制 |

### 2. Retain（保留消息）—— 离线也能拿到最新值

新设备上线订阅一个 Topic 时，**立刻收到 Broker 缓存的最后一条消息**（不一定要等下次发布）。

### 3. Last Will（遗嘱消息）—— 设备异常掉线通知

设备异常断电时，Broker **自动**代替设备发一条"我挂了"的消息。
→ 后端就知道：哦，这台电表出故障了。

---

## 六、MQTT 在本项目的位置

### 整体架构

```
┌────────────────────┐        ┌──────────────────────┐
│   设备端（电表）     │        │   本项目（后端）       │
│  ESP32 / 树莓派     │        │  zhitan-ems-mini     │
│                    │  MQTT  │                      │
│  自己写代码，         │ ──────▶│  暂不直接收 MQTT     │
│  周期性读电表数据     │        │  实际用 Netty Broker │
└────────────────────┘        └──────────────────────┘
                                       │
                                       ▼
                            ┌──────────────────────┐
                            │  MQTT Broker 端       │
                            │  （另一个开源项目）     │
                            │  zhitan-gateway 或     │
                            │  noodle-mqtt-netty    │
                            └──────────┬───────────┘
                                       │ HTTP/MQTT
                                       ▼
                              写入 InfluxDB / MySQL
```

### 关键点

- 本项目 `zhitan-ems-mini-master` **没有自带 MQTT Broker**
- 需要**单独部署**另一个开源项目 `zhitan-gateway` 或 `noodle-mqtt-netty` 来接收设备数据
- 项目里 `ProductEntity.java` 有这些字段（产品配置）：

```java
private String mqttAccount;    // MQTT 账号
private String mqttPassword;   // MQTT 密码
private String mqttSecret;     // MQTT 密钥
```

说明项目**支持给设备下发 MQTT 凭证**，由 Broker 鉴权用。

---

## 七、和时序数据库的关系

```
设备（电表）
   │
   │ 1. 通过 MQTT 发数据
   ▼
MQTT Broker
   │
   │ 2. Broker 把数据转发
   ▼
后端（Netty 接收 / 解析）
   │
   │ 3. 写入时序库
   ▼
InfluxDB ← 上一节讲的时序数据库
   │
   │ 4. 前端通过 HTTP API 读
   ▼
Vue 看板（实时曲线）
```

**MQTT 负责"传输"，InfluxDB 负责"存储"**。分工明确。

---

## 八、5 分钟体验 MQTT

### 方式 1：装 EMQX（推荐，最流行）

EMQX 是国产开源的 MQTT Broker，下载即用：

```powershell
# Docker 一键启动
docker run -d --name emqx -p 1883:1883 -p 18083:18083 emqx/emqx:latest
```

访问 http://127.0.0.1:18083 → 默认账号 `admin/public` → 看到管理界面。

### 方式 2：装 Mosquitto（最轻量）

```powershell
# Windows
# 下载：https://mosquitto.org/download/
# 安装后启动服务
net start mosquitto
```

### 方式 3：用在线公共 Broker（最快，零安装）

```powershell
# 直接用公共的 test.mosquitto.org
# 默认端口 1883，无需账号
```

---

## 九、测试工具（MQTT 客户端软件）

| 工具 | 平台 | 推荐度 |
|------|------|--------|
| **MQTTX** | Win/Mac/Linux | ⭐⭐⭐⭐⭐ 国产，开源，UI 漂亮 |
| MQTT Box | Chrome 插件 | ⭐⭐⭐ |
| Mosquitto CLI | 命令行 | ⭐⭐⭐ |

**强烈推荐 MQTTX**：https://mqttx.app/

### MQTTX 测试三步曲

1. 打开 MQTTX → 新建连接 → 地址填 `test.mosquitto.org:1883` → 连接
2. 新建两个标签页：
   - 标签 A 订阅 Topic：`test/topic`
   - 标签 B 发布到 Topic：`test/topic`，内容：`Hello MQTT`
3. 标签 A 立刻收到消息 → **MQTT 跑通了** ✅

---

## 十、对初学者的建议

### 第一次接触 MQTT 必懂的 5 件事

1. **3 个角色**：Publisher（发）、Subscriber（收）、Broker（中间人）
2. **1 个概念**：Topic（主题，相当于群名）
3. **1 个特色**：QoS（消息保证等级）
4. **本项目不直接用 MQTT**：MQTT Broker 是另一个项目（`zhitan-gateway`）
5. **数据流**：设备 → MQTT → Broker → 后端 → InfluxDB

### 不需要一开始就知道的

- MQTT 协议报文格式（CONNECT、PUBLISH、SUBSCRIBE 包结构）
- SSL/TLS 加密
- 集群部署
- 桥接（Bridge）

### 推荐学习路径

1. **第 1 天**：装 EMQX + MQTTX，跑通"测试三步曲"
2. **第 2 天**：看 5 分钟教程 https://www.emqx.io/docs/zh/v5.0/
3. **第 3 天**：在项目里部署 `zhitan-gateway` 看设备数据怎么流入
4. **第 4 天**：在代码里追一条设备数据的完整生命周期

---

## 十一、三个新概念对比（一次性串起来）

| 概念 | 一句话 | 项目里的角色 |
|------|-------|------------|
| **MQTT** | 设备**传输**数据的协议 | "快递员" |
| **InfluxDB** | 设备数据**存储**的数据库 | "仓库" |
| **Redis** | 后端**缓存**用的数据库 | "小便签本" |

### 完整数据流

```
设备电表
   │ MQTT 发数据
   ▼
Broker（zhitan-gateway） ← 快递站
   │
   ▼
后端解析 → 存入 InfluxDB ← 入库
   │
   ▼
Redis 缓存热点数据 ← 便签
   │
   ▼
前端 Vue 展示 ← 取货
```

---

## 附录 A：常见端口

| 端口 | 用途 |
|------|------|
| **1883** | MQTT 默认端口（TCP） |
| **8883** | MQTT + SSL/TLS |
| **8083** | MQTT over WebSocket（浏览器用） |
| **18083** | EMQX 管理界面 |

---

## 附录 B：常见报错速查

| 报错 | 原因 | 解决 |
|------|------|------|
| `Connection refused` | Broker 没启动 | 启动 EMQX / Mosquitto |
| `Not authorized` | 账号密码错 | 检查 mqttAccount / mqttPassword |
| `Connection timeout` | 防火墙挡了 | 开放 1883 端口 |
| `Topic not allowed` | ACL 限制 | Broker 配置白名单 |

---

> 文档版本：v1.0
> 最后更新：2026-06-29
