# 后端组件化架构调用关系

本文档详细说明互联网医院后端组件化架构中各层级之间的调用关系和协作模式，帮助开发者理解如何将基础组件层、基础服务层、领域服务层、应用服务层和集成功能有效串联起来。

## 🏗️ 整体架构视图

```
┌─────────────────────────────────────────────────────────────┐
│                     应用服务层                               │
│  ┌─────────────┐  ┌─────────────┐  ┌──────    ───────┐        │
│  │ 病历管理服务 │  │ 处方管理服务 │  │ 订单管理服务 │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     领域服务层                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌───────┐│
│  │ 医生服务 │ │ 患者服务 │ │ 诊断服务 │ │ 症状服务 │ │处方服务││
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └───────┘│
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     基础服务层                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │ 认证服务 │ │ 通知服务 │ │ 文件服务 │ │ 配置服务 │          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     基础组件层                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ 工具类库 │ │ 异常处理 │ │ 数据结构 │ │ 常量枚举 │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
└─────────────────────────────────────────────────────────────┘
```

## 📞 调用关系详解

### 1. 应用服务层调用模式

应用服务层作为最高层级，主要负责业务流程编排和多服务协调：

#### 病历管理服务调用示例
```java
@Service
public class MedicalRecordApplicationService {
    
    @Autowired
    private PatientDomainService patientService;          // 调用领域服务
    
    @Autowired
    private DiagnosisDomainService diagnosisService;      // 调用领域服务
    
    @Autowired
    private AuthInfrastructureService authService;        // 调用基础服务
    
    @Autowired
    private NotificationInfrastructureService notifyService; // 调用基础服务
    
    public MedicalRecordResult createMedicalRecord(CreateRequest request) {
        try {
            // 1. 调用基础服务进行身份验证
            UserInfo user = authService.verifyToken(request.getToken());
            if (user == null) {
                throw new BusinessException("用户未认证");
            }
            
            // 2. 调用领域服务验证患者信息
            PatientInfo patient = patientService.validateAndGetPatient(request.getPatientId());
            
            // 3. 调用领域服务进行症状分析
            List&lt;DiagnosisRecommendation&gt; diagnoses = 
                diagnosisService.analyzeSymptoms(request.getSymptoms());
            
            // 4. 使用基础组件处理数据转换
            MedicalRecord record = ConvertUtils.convert(request, MedicalRecord.class);
            record.setPatient(patient);
            record.setDiagnoses(diagnoses);
            record.setCreateTime(DateUtils.now());
            
            // 5. 保存病历
            MedicalRecord savedRecord = medicalRecordRepository.save(record);
            
            // 6. 调用基础服务发送通知
            NotificationRequest notification = new NotificationRequest();
            notification.setUserId(patient.getId());
            notification.setMessage("您的病历已创建完成");
            notifyService.sendNotification(notification);
            
            return new MedicalRecordResult(savedRecord);
            
        } catch (BusinessException e) {
            // 使用基础组件的异常处理
            log.error("创建病历失败: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            throw new SystemException("系统异常", e);
        }
    }
}
```

### 2. 领域服务层调用模式

领域服务层主要调用基础服务层和基础组件层：

#### 诊断服务调用示例
```java
@Service
public class DiagnosisDomainService {
    
    @Autowired
    private ConfigInfrastructureService configService;    // 调用基础服务
    
    @Autowired
    private FileInfrastructureService fileService;        // 调用基础服务
    
    public List&lt;DiagnosisRecommendation&gt; analyzeSymptoms(List&lt;String&gt; symptoms) {
        try {
            // 1. 调用基础服务获取配置
            String aiModelConfig = configService.getConfig("diagnosis.ai.model");
            
            // 2. 使用基础组件处理数据
            if (CollectionUtils.isEmpty(symptoms)) {
                throw new BusinessException(ErrorCodeEnum.INVALID_PARAMS, "症状不能为空");
            }
            
            // 3. 症状标准化处理
            List&lt;String&gt; standardizedSymptoms = symptoms.stream()
                .map(StringUtils::trim)
                .filter(StringUtils::isNotBlank)
                .collect(Collectors.toList());
            
            // 4. 查询诊断知识库
            List&lt;Diagnosis&gt; possibleDiagnoses = diagnosisRepository
                .findBySymptoms(standardizedSymptoms);
            
            // 5. AI辅助分析（如果配置开启）
            if (Boolean.parseBoolean(aiModelConfig)) {
                AIAnalysisResult aiResult = aiService.analyzeDiagnosis(standardizedSymptoms);
                possibleDiagnoses = mergeWithAIResult(possibleDiagnoses, aiResult);
            }
            
            // 6. 生成推荐结果
            return possibleDiagnoses.stream()
                .map(this::convertToRecommendation)
                .sorted((r1, r2) -&gt; r2.getConfidence().compareTo(r1.getConfidence()))
                .collect(Collectors.toList());
                
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("症状分析失败", e);
            throw new SystemException("诊断分析系统异常", e);
        }
    }
}
```

### 3. 基础服务层调用模式

基础服务层主要依赖基础组件层：

#### 认证服务调用示例
```java
@Service
public class AuthInfrastructureService {
    
    public UserInfo verifyToken(String token) {
        try {
            // 1. 使用基础组件验证token格式
            if (StringUtils.isBlank(token)) {
                throw new BusinessException(ErrorCodeEnum.TOKEN_EMPTY, "Token不能为空");
            }
            
            // 2. 使用基础组件解密token
            String decryptedToken = CryptoUtils.decrypt(token);
            
            // 3. 解析token内容
            Map&lt;String, Object&gt; claims = JwtUtils.parseToken(decryptedToken);
            
            // 4. 验证token过期时间
            Date expireTime = DateUtils.parseDate(claims.get("exp").toString());
            if (DateUtils.isExpired(expireTime)) {
                throw new BusinessException(ErrorCodeEnum.TOKEN_EXPIRED, "Token已过期");
            }
            
            // 5. 构建用户信息
            UserInfo userInfo = new UserInfo();
            userInfo.setUserId(Long.valueOf(claims.get("userId").toString()));
            userInfo.setUsername(claims.get("username").toString());
            userInfo.setRoles(Arrays.asList(claims.get("roles").toString().split(",")));
            
            return userInfo;
            
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Token验证失败", e);
            throw new SystemException("认证服务异常", e);
        }
    }
}
```
#### Feign客户端调用示例
```java
// 应用服务调用领域服务
@FeignClient(name = "domain-service", fallback = DomainServiceFallback.class)
public interface DomainServiceClient {
    
    @PostMapping("/diagnosis/analyze")
    BaseResponse&lt;List&lt;DiagnosisRecommendation&gt;&gt; analyzeSymptoms(
        @RequestBody List&lt;String&gt; symptoms);
    
    @GetMapping("/patient/{patientId}")
    BaseResponse&lt;PatientInfo&gt; getPatientInfo(@PathVariable Long patientId);
}
 
```
  
这个架构调用关系说明为开发者提供了清晰的服务间协作模式，确保各层级职责明确，调用链路清晰，便于系统维护和扩展。