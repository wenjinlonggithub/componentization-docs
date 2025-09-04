# 基础组件层

基础组件层是基础层，提供最小粒度的工具类、常量定义、数据结构和异常处理，是整个后端组件化体系的基石。

## 🎯 设计理念

基础组件层遵循"单一职责、高度复用"原则，每个组件专注于一个特定的基础功能。完全脱离业务逻辑，保持高度的独立性和复用性，可以在任何后端组件化中使用。

## 🏗️ 设计原则

### 单一职责
- **功能专一**: 每个组件只负责一个明确的基础功能
- **接口简洁**: 最小化的API设计，降低使用复杂度
- **状态无关**: 无内部状态，完全由外部控制
- **依赖最小**: 不依赖特定的业务逻辑或数据结构

### 高度复用
- **场景无关**: 不绑定特定的业务场景或应用领域
- **配置驱动**: 通过配置参数实现不同的功能效果
- **组合友好**: 易于与其他组件和服务组合使用
- **跨服务共享**: 可在多个后端组件化间共享使用

### 性能优先
- **轻量实现**: 最小的代码体积和运行时开销
- **高效处理**: 优化的算法和数据结构
- **内存友好**: 避免内存泄漏和不必要的对象创建
- **快速启动**: 支持按需加载和延迟初始化

## 📦 组件分类

### 🛠️ 通用工具类 (Utils)
提供常用的工具方法和辅助函数

**核心功能**:
- 字符串处理工具 (StringUtils)
- 日期时间工具 (DateUtils)
- 数据转换工具 (ConvertUtils)
- 加密解密工具 (CryptoUtils)

**设计特点**:
- 静态方法设计，无需实例化
- 空值安全处理
- 性能优化的算法实现
- 支持链式调用

**典型场景**:
- 数据格式化和验证
- 字符串操作和转换
- 时间计算和格式化
- 密码加密和token生成

### ⚠️ 异常处理 (Exception)
统一的异常定义和处理机制

**核心功能**:
- 业务异常基类定义
- 系统异常分类处理
- 异常码和错误信息管理
- 全局异常处理器

**设计理念**:
- 分层异常处理策略
- 异常信息国际化支持
- 异常日志记录和追踪
- 用户友好的错误提示

**异常类型**:
- `BusinessException` - 业务异常
- `SystemException` - 系统异常
- `ValidationException` - 参数验证异常
- `AuthenticationException` - 认证异常

### 📊 数据传输对象 (DTO)
标准化的数据传输结构

**核心功能**:
- 通用请求响应结构
- 分页查询结构定义
- 数据校验注解支持
- JSON序列化配置

**结构设计**:
- `BaseRequest` - 基础请求类
- `BaseResponse` - 基础响应类
- `PageRequest` - 分页请求类
- `PageResponse` - 分页响应类

**特性支持**:
- Bean Validation 参数校验
- Jackson 序列化配置
- Swagger API 文档注解
- 多环境配置支持

### 📋 常量枚举 (Enums)
系统常量和枚举定义

**核心功能**:
- 业务状态枚举定义
- 系统配置常量
- 错误码常量定义
- 医疗行业标准常量

**分类管理**:
- `StatusEnum` - 通用状态枚举
- `ErrorCodeEnum` - 错误码枚举
- `ConfigConstants` - 配置常量
- `MedicalConstants` - 医疗常量

**医疗领域常量**:
- 疾病分类编码 (ICD-10)
- 药品分类编码
- 医疗机构等级定义
- 诊疗项目编码

## 💡 使用场景

### 跨服务共享
```java
// 在任何后端组件化中使用工具类
String encrypted = CryptoUtils.encrypt(password);
Date formattedDate = DateUtils.parseDate(dateString, "yyyy-MM-dd");
```

### 统一异常处理
```java
// 抛出业务异常
throw new BusinessException(ErrorCodeEnum.USER_NOT_FOUND, "用户不存在");

// 全局异常处理
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(BusinessException.class)
    public BaseResponse handleBusinessException(BusinessException e) {
        return BaseResponse.error(e.getErrorCode(), e.getMessage());
    }
}
```

### 标准化数据传输
```java
// 统一响应格式
public BaseResponse<UserDTO> getUserInfo(Long userId) {
    UserDTO user = userService.getUserById(userId);
    return BaseResponse.success(user);
}

// 分页查询
public PageResponse<UserDTO> getUserList(PageRequest request) {
    return userService.getUserPage(request);
}
```

## 🔧 扩展指南

### 自定义工具类
```java
@Component
public class MedicalUtils {
    
    /**
     * 根据身份证计算年龄
     */
    public static Integer calculateAge(String idCard) {
        // 实现逻辑
        return age;
    }
    
    /**
     * 验证医疗编码格式
     */
    public static boolean validateMedicalCode(String code) {
        // 实现逻辑
        return isValid;
    }
}
```

### 自定义异常类型
```java
public class MedicalException extends BusinessException {
    
    public MedicalException(String errorCode, String message) {
        super(errorCode, message);
    }
    
    // 医疗业务特定异常
    public static MedicalException patientNotFound() {
        return new MedicalException("MEDICAL_001", "患者信息不存在");
    }
}
```