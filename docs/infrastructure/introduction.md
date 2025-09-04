# 基础服务层

基础服务层是通用可复用的后端组件化层，基于基础组件构建，提供标准化的基础功能和通用服务。

## 🎯 设计理念

基础服务层保持业务无关性，专注于提供跨业务域复用的通用功能。通过标准化的API设计和服务接口，确保不同业务场景下的一致性体验。

## 🏗️ 设计原则

### 通用性设计
- **业务无关**: 完全脱离具体业务逻辑，专注于通用功能
- **场景适配**: 通过配置参数适应不同的使用场景
- **接口统一**: 提供一致的REST API设计和调用方式

### 服务化特性
- **独立部署**: 每个服务可独立部署和扩缩容
- **故障隔离**: 服务间故障不会相互影响
- **健康检查**: 提供服务健康状态检查接口
 

## 📦 服务分类

### 🔐 用户认证服务 (Auth Service)
统一的身份认证和授权服务

**核心功能**:
- JWT Token 生成和验证
- 用户登录状态管理

**技术实现**:
- JWT 无状态认证
- Redis Session 存储 
- 
**API接口**:
```java
@RestController
@RequestMapping("/auth")
public class AuthController {
    
    @PostMapping("/login")
    public BaseResponse<AuthToken> login(@RequestBody LoginRequest request);
    
    @PostMapping("/logout")  
    public BaseResponse<Void> logout(@RequestHeader String token);
    
    @GetMapping("/verify")
    public BaseResponse<UserInfo> verifyToken(@RequestHeader String token);
}
```

### 📧 通知服务 (Notification Service)
多渠道消息通知服务

**核心功能**:
- 短信通知 (阿里云SMS、腾讯云SMS)
- 通知 (SMTP、企业邮箱、钉钉通知)
- 站内消息通知
- 推送通知 (极光推送、个推)

**消息队列**:
- RabbitMQ 异步消息处理
- 消息持久化和重试

### 📁 文件服务 (File Service)  
统一的文件存储和管理服务

**存储支持**:
- 腾讯云COS对象存储  
- 本地文件存储
- ES存储

**功能特性**:
- 文件上传下载
- 图片压缩和裁剪
- 文件预览和转换
 
 
## 🔧 技术架构

### SpringBoot集成
```yaml
# application.yml
spring:
  application:
    name: infrastructure-service
  cloud:
    nacos:
      discovery:
        server-addr: ${NACOS_SERVER:localhost:8848}
      config:
        server-addr: ${NACOS_SERVER:localhost:8848}
        file-extension: yml
```

### Feign服务调用
```java
@FeignClient(name = "infrastructure-service", fallback = InfrastructureFallback.class)
public interface InfrastructureClient {
    
    @PostMapping("/auth/verify")
    BaseResponse<UserInfo> verifyToken(@RequestHeader("Authorization") String token);
    
    @PostMapping("/notification/send")
    BaseResponse<Void> sendNotification(@RequestBody NotificationRequest request);
}
```
 

## 💡 使用场景

### 服务间认证
```java
// 在任何业务服务中验证用户身份
@Autowired
private InfrastructureClient infrastructureClient;

public void validateUser(String token) {
    BaseResponse<UserInfo> response = infrastructureClient.verifyToken(token);
    if (!response.isSuccess()) {
        throw new AuthenticationException("用户认证失败");
    }
}
```

### 异步通知
```java
// 发送异步通知
@Async
public void sendNotification(String userId, String message) {
    NotificationRequest request = new NotificationRequest();
    request.setUserId(userId);
    request.setMessage(message);
    request.setType(NotificationType.SMS);
    
    infrastructureClient.sendNotification(request);
}
```

### 文件操作
```java
// 文件上传处理
@PostMapping("/upload")
public BaseResponse<FileInfo> uploadFile(@RequestParam MultipartFile file) {
    // 调用文件服务
    FileUploadRequest request = new FileUploadRequest();
    request.setFile(file);
    request.setBucket("medical-files");
    
    return fileClient.uploadFile(request);
}
```
