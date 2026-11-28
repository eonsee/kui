Spring Boot 项目启动时提示 `java:程序包org.springframework.boot不存在`，通常是依赖没有正常全部加载完全。

## 解决办法

1. 清理缓存
2. 重新构建项目
3. 重新加载 Maven 依赖

最省事的做法是直接重新加载 Maven 依赖，一般就能恢复。
