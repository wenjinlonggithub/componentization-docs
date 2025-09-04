# 用户认证服务 (Auth Service)

用户认证服务是基础服务层的核心服务，提供统一的身份认证、授权管理和安全控制功能。

## 🏷️ 服务信息

| 项目 | 信息 |
|------|------|
| **服务名称** | auth-service |
| **端口** | 8080 |
| **版本** | v2.1.0 |
| **负责人** | 安全团队 |
| **依赖服务** | user-service, redis-cluster |

## 🔐 业务职责

### 核心功能
- **用户认证**: 支持多种登录方式（用户名密码、手机号、第三方OAuth）
- **会话管理**: JWT Token生成、验证、刷新和失效
- **权限控制**: 基于RBAC的角色权限管理
- **安全防护**: 防暴力破解、设备指纹、异常登录检测

### 安全特性
- JWT无状态认证机制
- Redis分布式会话存储
- 多重安全验证策略
- 完整的审计日志记录

## 🏗️ 技术架构

### 认证流程
```mermaid
sequenceDiagram
    participant C as 客户端
    participant G as 网关
    participant A as 认证服务
    participant R as Redis
    participant U as 用户服务
    
    C->>G: 登录请求
    G->>A: 转发认证请求
    A->>U: 验证用户凭证
    U-->>A: 返回用户信息
    A->>R: 存储会话信息
    A-->>C: 返回JWT Token
    
    C->>G: 业务请求 (带Token)
    G->>A: 验证Token
    A->>R: 检查会话状态
    A-->>G: 返回用户信息
    G->>业务服务: 转发请求
```

## 📊 数据模型

### JWT Token结构
```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user123",
    "userId": 123456,
    "username": "doctor_zhang",
    "roles": ["DOCTOR", "SENIOR_DOCTOR"],
    "permissions": ["READ_PATIENT", "WRITE_DIAGNOSIS"],
    "orgId": 1001,
    "deptId": 2001,
    "iat": 1642593600,
    "exp": 1642680000,
    "jti": "token-uuid"
  }
}
```

### 用户会话信息
```java
public class UserSession {
    private String userId;
    private String username;
    private String realName;
    private List<String> roles;
    private List<String> permissions;
    private String orgId;
    private String deptId;
    private String deviceId;
    private String ipAddress;
    private LocalDateTime loginTime;
    private LocalDateTime lastActiveTime;
    private Boolean online;
}
```

## 🔌 API接口

### 1. 用户登录
支持多种登录方式的统一认证接口

```http
POST /api/auth/login
```

**请求体**:
```json
{
    "loginType": "PASSWORD",  // PASSWORD, SMS, WECHAT, etc.
    "username": "doctor_zhang",
    "password": "encrypted_password",
    "deviceInfo": {
        "deviceId": "device-uuid",
        "deviceType": "WEB",
        "browserName": "Chrome",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0..."
    },
    "captcha": {
        "code": "ABC123",
        "uuid": "captcha-uuid"
    }
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "登录成功",
    "data": {
        "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
        "tokenType": "Bearer",
        "expiresIn": 7200,
        "userInfo": {
            "userId": 123456,
            "username": "doctor_zhang",
            "realName": "张医生",
            "avatar": "https://avatar.url/123456.jpg",
            "roles": ["DOCTOR", "SENIOR_DOCTOR"],
            "permissions": ["READ_PATIENT", "WRITE_DIAGNOSIS", "PRESCRIBE"],
            "orgId": 1001,
            "orgName": "中心医院",
            "deptId": 2001,
            "deptName": "心内科"
        }
    }
}
```

### 2. Token验证
验证Token的有效性并返回用户信息

```http
GET /api/auth/verify
Authorization: Bearer {token}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "Token有效",
    "data": {
        "valid": true,
        "userId": 123456,
        "username": "doctor_zhang",
        "roles": ["DOCTOR", "SENIOR_DOCTOR"],
        "permissions": ["READ_PATIENT", "WRITE_DIAGNOSIS"],
        "tokenInfo": {
            "jti": "token-uuid",
            "iat": 1642593600,
            "exp": 1642680000,
            "remainingTime": 3600
        }
    }
}
```

### 3. Token刷新
使用refresh token获取新的access token

```http
POST /api/auth/refresh
```

**请求体**:
```json
{
    "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "Token刷新成功",
    "data": {
        "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refreshToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
        "expiresIn": 7200
    }
}
```

### 4. 用户登出
注销当前会话

```http
POST /api/auth/logout
Authorization: Bearer {token}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "登出成功",
    "data": null
}
```

### 5. 权限检查
检查用户是否具有特定权限

```http
POST /api/auth/check-permission
Authorization: Bearer {token}
```

**请求体**:
```json
{
    "resource": "PATIENT_INFO",
    "action": "READ",
    "context": {
        "patientId": 789,
        "orgId": 1001
    }
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "权限检查完成",
    "data": {
        "hasPermission": true,
        "reason": "用户具有READ_PATIENT权限",
        "policies": [
            {
                "policyId": "policy-001",
                "effect": "ALLOW",
                "conditions": ["same_org"]
            }
        ]
    }
}
```

### 6. 获取在线用户
获取当前在线用户列表

```http
GET /api/auth/online-users?page=1&size=20&orgId=1001
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "查询成功",
    "data": {
        "content": [
            {
                "userId": 123456,
                "username": "doctor_zhang",
                "realName": "张医生",
                "orgName": "中心医院",
                "deptName": "心内科",
                "loginTime": "2024-01-20 09:00:00",
                "lastActiveTime": "2024-01-20 14:30:00",
                "ipAddress": "192.168.1.100",
                "deviceType": "WEB"
            }
        ],
        "totalElements": 156,
        "totalPages": 8
    }
}
```

## ⚙️ 配置参数

### JWT配置
```yaml
# application.yml
auth:
  jwt:
    secret: ${JWT_SECRET:your-secret-key}
    issuer: medical-auth-service
    access-token-expire: 7200  # 2小时
    refresh-token-expire: 604800  # 7天
    algorithm: RS256
    
  session:
    redis-key-prefix: "session:"
    max-sessions-per-user: 3
    session-timeout: 7200
    
  security:
    login-attempt-limit: 5
    lockout-duration: 300  # 5分钟
    password-complexity: true
    device-binding: false
```

### Redis配置
```yaml
spring:
  redis:
    cluster:
      nodes: 
        - redis-1:6379
        - redis-2:6379
        - redis-3:6379
    lettuce:
      pool:
        max-active: 200
        max-idle: 20
        min-idle: 5
    timeout: 2000ms
```

## 🔒 安全机制

### 防护策略
```java
@Component
public class SecurityPolicy {
    
    /**
     * 防暴力破解
     */
    public boolean checkBruteForce(String username, String ip) {
        String key = "login_attempt:" + username + ":" + ip;
        Integer attempts = redisTemplate.opsForValue().get(key);
        
        if (attempts != null && attempts >= MAX_ATTEMPTS) {
            return false; // 已被锁定
        }
        return true;
    }
    
    /**
     * 异常登录检测
     */
    public SecurityAlert detectAbnormalLogin(LoginRequest request) {
        // 检查地理位置异常
        if (isLocationAbnormal(request.getUserId(), request.getIpAddress())) {
            return SecurityAlert.LOCATION_ABNORMAL;
        }
        
        // 检查设备异常
        if (isDeviceAbnormal(request.getUserId(), request.getDeviceId())) {
            return SecurityAlert.DEVICE_ABNORMAL;
        }
        
        return SecurityAlert.NORMAL;
    }
}
```

### 审计日志
```java
@EventListener
@Component
public class SecurityAuditListener {
    
    @EventListener
    public void handleLoginEvent(LoginEvent event) {
        SecurityAuditLog log = SecurityAuditLog.builder()
            .userId(event.getUserId())
            .action("LOGIN")
            .result(event.isSuccess() ? "SUCCESS" : "FAILED")
            .ipAddress(event.getIpAddress())
            .userAgent(event.getUserAgent())
            .timestamp(LocalDateTime.now())
            .build();
            
        auditLogService.save(log);
    }
    
    @EventListener  
    public void handlePermissionCheck(PermissionCheckEvent event) {
        // 记录权限检查日志
        SecurityAuditLog log = SecurityAuditLog.builder()
            .userId(event.getUserId())
            .action("PERMISSION_CHECK")
            .resource(event.getResource())
            .result(event.hasPermission() ? "GRANTED" : "DENIED")
            .timestamp(LocalDateTime.now())
            .build();
            
        auditLogService.save(log);
    }
}
```

## 📈 监控指标

### 关键指标
- **认证成功率**: > 99%
- **平均响应时间**: < 200ms
- **Token验证QPS**: > 5000
- **并发登录用户数**: 实时监控

### Prometheus指标
```java
@Component
public class AuthMetrics {
    
    private final Counter loginAttempts;
    private final Counter authenticationSuccess;
    private final Counter authenticationFailure;
    private final Timer tokenValidationTime;
    private final Gauge onlineUsers;
    
    public AuthMetrics(MeterRegistry meterRegistry) {
        this.loginAttempts = Counter.builder("auth.login.attempts")
            .description("登录尝试次数")
            .tag("type", "total")
            .register(meterRegistry);
            
        this.authenticationSuccess = Counter.builder("auth.authentication.success")
            .description("认证成功次数")
            .register(meterRegistry);
            
        this.tokenValidationTime = Timer.builder("auth.token.validation.time")
            .description("Token验证耗时")
            .register(meterRegistry);
    }
}
```

## 🧪 测试用例

### 安全测试
```java
@SpringBootTest
class AuthSecurityTest {
    
    @Test
    void testBruteForceProtection() {
        // 测试暴力破解防护
        String username = "testuser";
        String wrongPassword = "wrongpassword";
        
        // 连续5次错误登录
        for (int i = 0; i < 5; i++) {
            LoginRequest request = new LoginRequest(username, wrongPassword);
            authService.login(request);
        }
        
        // 第6次登录应该被拒绝
        assertThatThrownBy(() -> {
            authService.login(new LoginRequest(username, "anypassword"));
        }).isInstanceOf(AccountLockedException.class);
    }
    
    @Test  
    void testJwtTokenSecurity() {
        // 测试JWT Token的安全性
        UserDetails user = createTestUser();
        String token = jwtTokenProvider.generateToken(user);
        
        // 验证Token结构
        assertThat(jwtTokenProvider.validateToken(token)).isTrue();
        
        // 验证篡改检测
        String tamperedToken = token.substring(0, token.length() - 10) + "tampered123";
        assertThat(jwtTokenProvider.validateToken(tamperedToken)).isFalse();
    }
}
```

## 🚀 部署配置

### Docker Compose
```yaml
version: '3.8'
services:
  auth-service:
    image: medical/auth-service:2.1.0
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - JWT_SECRET=${JWT_SECRET}
      - REDIS_CLUSTER_NODES=redis-1:6379,redis-2:6379,redis-3:6379
    depends_on:
      - redis-cluster
    networks:
      - medical-network
      
  redis-cluster:
    image: redis:7-alpine
    networks:
      - medical-network
```

### 健康检查
```yaml
# Kubernetes健康检查配置
livenessProbe:
  httpGet:
    path: /actuator/health
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 30
  
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 5
```