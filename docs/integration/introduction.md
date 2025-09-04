# 集成工具

集成工具是基于SpringBoot后端组件化生态封装的工具组件库，提供服务治理、配置管理、服务调用等核心能力。

## 🎯 设计理念

集成工具遵循"简化集成、统一管理"的原则，将常用的后端组件化基础设施抽象为易用的工具组件。通过SpringBoot的自动配置和约定大于配置的理念，提供开箱即用的集成能力。

## 🏗️ 设计原则

### 开箱即用
- **零配置启动**: 基于SpringBoot自动配置，最小化手动配置
- **约定大于配置**: 遵循行业最佳实践的默认配置
- **渐进式增强**: 支持按需定制和高级配置
- **版本兼容**: 保持向后兼容性

### 云原生集成
- **服务发现**: 自动服务注册和发现机制
- **配置中心**: 集中化配置管理和热更新
- **负载均衡**: 多种负载均衡策略支持
- **容错机制**: 熔断、重试、降级等容错能力

### 监控可观测
- **链路追踪**: 分布式请求链路跟踪
- **指标监控**: 业务和技术指标监控
- **日志聚合**: 统一日志收集和分析
- **健康检查**: 服务健康状态监控

## 📦 工具分类

### 🌐 Nacos集成 (Nacos Integration)
基于Nacos的服务发现和配置管理

**核心功能**:
- 服务注册与发现
- 动态配置管理
- 多环境配置隔离
- 配置变更通知

**自动配置**:
```java
@Configuration
@ConditionalOnClass(NacosDiscoveryProperties.class)
@EnableNacosDiscovery
public class NacosAutoConfiguration {
    
    @Bean
    @ConditionalOnMissingBean
    public NacosConfigManager nacosConfigManager() {
        return new NacosConfigManager();
    }
    
    @Bean
    public NacosServiceRegistry nacosServiceRegistry() {
        return new NacosServiceRegistry();
    }
}
```

**使用示例**:
```yaml
# application.yml
spring:
  cloud:
    nacos:
      discovery:
        server-addr: ${NACOS_SERVER:localhost:8848}
        namespace: ${NACOS_NAMESPACE:public}
        group: ${NACOS_GROUP:medical-services}
      config:
        server-addr: ${NACOS_SERVER:localhost:8848}
        file-extension: yml
        shared-configs:
          - dataId: common-config.yml
            refresh: true
```

**动态配置监听**:
```java
@Component
@RefreshScope
public class DynamicConfigBean {
    
    @Value("${medical.diagnosis.threshold:0.8}")
    private Double diagnosisThreshold;
    
    @NacosValue(value = "${medical.prescription.check:true}", autoRefreshed = true)
    private Boolean prescriptionCheckEnabled;
    
    @EventListener
    public void onConfigChanged(ConfigChangeEvent event) {
        log.info("配置变更: {}", event.getChangedConfigs());
    }
}
```

### 🔗 Feign声明式调用 (Feign Integration)
基于Feign的服务间声明式调用

**核心特性**:
- 声明式REST客户端
- 负载均衡集成
- 熔断降级支持
- 请求响应拦截

**客户端定义**:
```java
@FeignClient(
    name = "medical-domain-service",
    fallback = MedicalServiceFallback.class,
    configuration = FeignConfig.class
)
public interface MedicalDomainClient {
    
    @GetMapping("/diagnosis/search")
    BaseResponse<List<DiagnosisItem>> searchDiagnosis(
        @RequestParam("keyword") String keyword,
        @RequestParam("category") String category
    );
    
    @PostMapping("/prescription/validate")
    BaseResponse<ValidationResult> validatePrescription(
        @RequestBody PrescriptionRequest request
    );
    
    @GetMapping("/patient/{patientId}")
    BaseResponse<PatientInfo> getPatientInfo(
        @PathVariable("patientId") Long patientId
    );
}
```

**降级处理**:
```java
@Component
public class MedicalServiceFallback implements MedicalDomainClient {
    
    @Override
    public BaseResponse<List<DiagnosisItem>> searchDiagnosis(String keyword, String category) {
        log.warn("诊断服务调用失败，返回默认结果");
        return BaseResponse.success(Collections.emptyList());
    }
    
    @Override
    public BaseResponse<ValidationResult> validatePrescription(PrescriptionRequest request) {
        log.warn("处方验证服务不可用，跳过验证");
        ValidationResult result = ValidationResult.builder()
            .valid(true)
            .message("服务暂不可用，已跳过验证")
            .build();
        return BaseResponse.success(result);
    }
}
```

**Feign配置**:
```java
@Configuration
public class FeignConfig {
    
    @Bean
    public Logger.Level feignLoggerLevel() {
        return Logger.Level.BASIC;
    }
    
    @Bean
    public RequestInterceptor requestInterceptor() {
        return template -> {
            // 传递用户认证信息
            String token = SecurityContextHolder.getContext().getAuthentication().getName();
            template.header("Authorization", "Bearer " + token);
            
            // 传递链路追踪信息
            String traceId = TraceContext.traceId();
            template.header("X-Trace-Id", traceId);
        };
    }
    
    @Bean
    public Retryer retryer() {
        return new Retryer.Default(100, 1000, 3);
    }
}
```

### 🚪 API网关集成 (Gateway Integration)
基于Spring Cloud Gateway的API网关

**网关功能**:
- 路由转发和负载均衡
- 请求限流和熔断
- 认证授权拦截
- 统一日志和监控

**路由配置**:
```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: medical-application
          uri: lb://medical-application-service
          predicates:
            - Path=/api/application/**
          filters:
            - StripPrefix=2
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 10
                redis-rate-limiter.burstCapacity: 20
                
        - id: medical-domain  
          uri: lb://medical-domain-service
          predicates:
            - Path=/api/domain/**
          filters:
            - StripPrefix=2
            - name: CircuitBreaker
              args:
                name: domainServiceCB
                fallbackUri: forward:/fallback/domain
```

**自定义过滤器**:
```java
@Component
public class AuthenticationGatewayFilter implements GatewayFilter {
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        
        ServerHttpRequest request = exchange.getRequest();
        String token = request.getHeaders().getFirst("Authorization");
        
        if (StringUtils.isEmpty(token)) {
            return unauthorizedResponse(exchange);
        }
        
        // Token验证
        return validateToken(token)
            .flatMap(userInfo -> {
                // 添加用户信息到请求头
                ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Id", userInfo.getUserId().toString())
                    .header("X-User-Role", userInfo.getRole())
                    .build();
                
                ServerWebExchange modifiedExchange = exchange.mutate()
                    .request(modifiedRequest)
                    .build();
                
                return chain.filter(modifiedExchange);
            })
            .onErrorResume(ex -> unauthorizedResponse(exchange));
    }
}
```

**全局异常处理**:
```java
@Component
public class GlobalErrorWebExceptionHandler implements ErrorWebExceptionHandler {
    
    @Override
    public Mono<Void> handle(ServerWebExchange exchange, Throwable ex) {
        
        ServerHttpResponse response = exchange.getResponse();
        response.getHeaders().add("Content-Type", "application/json;charset=UTF-8");
        
        BaseResponse<Void> errorResponse;
        
        if (ex instanceof TimeoutException) {
            response.setStatusCode(HttpStatus.REQUEST_TIMEOUT);
            errorResponse = BaseResponse.error("TIMEOUT", "请求超时");
        } else if (ex instanceof ConnectTimeoutException) {
            response.setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
            errorResponse = BaseResponse.error("SERVICE_UNAVAILABLE", "服务暂不可用");
        } else {
            response.setStatusCode(HttpStatus.INTERNAL_SERVER_ERROR);
            errorResponse = BaseResponse.error("INTERNAL_ERROR", "系统内部错误");
        }
        
        String body = JSON.toJSONString(errorResponse);
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        
        return response.writeWith(Mono.just(buffer));
    }
}
```

## 🔧 监控可观测

### 链路追踪集成
```java
@Configuration
@EnableZipkinServer
public class TracingConfiguration {
    
    @Bean
    public Sender sender() {
        return OkHttpSender.create("http://zipkin-server:9411/api/v2/spans");
    }
    
    @Bean
    public AsyncReporter<Span> spanReporter() {
        return AsyncReporter.create(sender());
    }
    
    @Bean
    public Tracing tracing() {
        return Tracing.newBuilder()
            .localServiceName("medical-service")
            .spanReporter(spanReporter())
            .sampler(Sampler.create(1.0f))
            .build();
    }
}
```

### 指标监控
```java
@Component
public class MedicalMetrics {
    
    private final Counter diagnosticRequests;
    private final Timer prescriptionValidationTime;
    private final Gauge activePatients;
    
    public MedicalMetrics(MeterRegistry meterRegistry) {
        this.diagnosticRequests = Counter.builder("medical.diagnostic.requests")
            .description("诊断请求总数")
            .register(meterRegistry);
            
        this.prescriptionValidationTime = Timer.builder("medical.prescription.validation.time")
            .description("处方验证耗时")
            .register(meterRegistry);
            
        this.activePatients = Gauge.builder("medical.patients.active")
            .description("活跃患者数")
            .register(meterRegistry, this, MedicalMetrics::getActivePatientCount);
    }
    
    public void recordDiagnosticRequest() {
        diagnosticRequests.increment();
    }
    
    public Timer.Sample startPrescriptionValidation() {
        return Timer.start(prescriptionValidationTime);
    }
    
    private double getActivePatientCount() {
        // 实现获取活跃患者数的逻辑
        return patientService.getActivePatientCount();
    }
}
```

## 💡 使用场景

### 服务间调用
```java
@Service
public class MedicalApplicationService {
    
    @Autowired
    private MedicalDomainClient domainClient;
    
    @Autowired
    private InfrastructureClient infrastructureClient;
    
    public DiagnosisResult performDiagnosis(DiagnosisRequest request) {
        
        // 1. 验证用户权限
        BaseResponse<UserInfo> userInfo = infrastructureClient.verifyToken(request.getToken());
        if (!userInfo.isSuccess()) {
            throw new AuthenticationException("用户认证失败");
        }
        
        // 2. 调用领域服务进行诊断
        BaseResponse<List<DiagnosisItem>> diagnosisResponse = 
            domainClient.searchDiagnosis(request.getKeyword(), request.getCategory());
        
        // 3. 发送通知
        NotificationRequest notification = NotificationRequest.builder()
            .userId(userInfo.getData().getUserId())
            .message("诊断结果已生成")
            .type(NotificationType.SYSTEM)
            .build();
        
        infrastructureClient.sendNotification(notification);
        
        return DiagnosisResult.builder()
            .diagnoses(diagnosisResponse.getData())
            .timestamp(System.currentTimeMillis())
            .build();
    }
}
```

### 配置热更新
```java
@Component
public class MedicalConfigManager {
    
    @NacosValue(value = "${medical.ai.enabled:false}", autoRefreshed = true)
    private Boolean aiEnabled;
    
    @NacosValue(value = "${medical.diagnosis.confidence.threshold:0.8}", autoRefreshed = true)
    private Double confidenceThreshold;
    
    @NacosConfigListener(dataId = "medical-business-config.yml")
    public void onMedicalConfigChanged(String configInfo) {
        log.info("医疗业务配置发生变更: {}", configInfo);
        
        // 重新初始化相关组件
        medicalBusinessService.reinitialize(configInfo);
    }
    
    public boolean isAIEnabled() {
        return aiEnabled;
    }
    
    public Double getConfidenceThreshold() {
        return confidenceThreshold;
    }
}
```

## 🔧 扩展指南

### 自定义Feign客户端
```java
@FeignClient(
    name = "custom-medical-service",
    url = "${custom.service.url}",
    configuration = CustomFeignConfig.class
)
public interface CustomMedicalClient {
    
    @PostMapping(value = "/custom/endpoint", consumes = "application/json")
    BaseResponse<CustomResult> customOperation(@RequestBody CustomRequest request);
}
```

### 自定义网关过滤器
```java
@Component
public class MedicalDataEncryptionFilter implements GlobalFilter, Ordered {
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        
        ServerHttpRequest request = exchange.getRequest();
        
        // 敏感医疗数据加密处理
        if (isMedicalDataRequest(request)) {
            return handleEncryption(exchange, chain);
        }
        
        return chain.filter(exchange);
    }
    
    @Override
    public int getOrder() {
        return -1; // 高优先级执行
    }
}
```