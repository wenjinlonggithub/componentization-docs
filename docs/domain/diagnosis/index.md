# 诊断服务 (Diagnosis Service)

诊断服务是医疗领域服务层的核心服务，提供疾病诊断相关的所有功能，包括诊断搜索、诊断推荐、诊断验证等。

## 🏷️ 服务信息

| 项目 | 信息 |
|------|------|
| **服务名称** | diagnosis-service |
| **端口** | 8081 |
| **版本** | v1.0.0 |
| **负责人** | 医疗团队 |
| **依赖服务** | patient-service, medical-knowledge-service |

## 🎯 业务职责

### 核心功能
- **诊断搜索**: 基于关键词、症状、ICD编码搜索诊断
- **诊断推荐**: 根据患者症状推荐可能的诊断
- **诊断验证**: 验证诊断的合理性和准确性
- **诊断统计**: 提供诊断相关的统计分析

### 数据管理
- 维护完整的疾病诊断知识库
- 管理ICD-10/ICD-11编码体系
- 处理诊断相关的业务规则
- 记录诊断决策过程和结果

## 📊 数据模型

### 诊断实体
```java
@Entity
@Table(name = "diagnosis")
public class Diagnosis {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "icd_code", nullable = false)
    private String icdCode;  // ICD-10编码
    
    @Column(name = "name", nullable = false)
    private String name;  // 诊断名称
    
    @Column(name = "category")
    private String category;  // 诊断分类
    
    @Column(name = "description")
    private String description;  // 详细描述
    
    @Column(name = "severity_level")
    private Integer severityLevel;  // 严重程度(1-5)
    
    @Column(name = "prevalence")
    private Double prevalence;  // 患病率
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
```

### 诊断推荐结果
```java
public class DiagnosisRecommendation {
    private Long diagnosisId;
    private String icdCode;
    private String name;
    private String category;
    private Double confidenceScore;  // 置信度 0-1
    private List<String> matchingSymptoms;  // 匹配的症状
    private String reasoning;  // 推荐理由
    private List<String> suggestedTests;  // 建议检查
}
```

## 🔌 API接口

### 1. 诊断搜索
根据关键词搜索诊断信息

```http
GET /api/diagnosis/search?keyword={keyword}&category={category}&page={page}&size={size}
```

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | String | 是 | 搜索关键词 |
| category | String | 否 | 诊断分类过滤 |
| page | Integer | 否 | 页码，默认1 |
| size | Integer | 否 | 每页大小，默认10 |

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "查询成功",
    "data": {
        "content": [
            {
                "id": 1001,
                "icdCode": "J44.1",
                "name": "慢性阻塞性肺疾病伴急性加重",
                "category": "呼吸系统疾病",
                "description": "慢性阻塞性肺疾病的急性恶化期...",
                "severityLevel": 3,
                "prevalence": 0.05
            }
        ],
        "totalElements": 156,
        "totalPages": 16,
        "number": 1,
        "size": 10
    }
}
```

### 2. 诊断推荐
基于症状推荐可能的诊断

```http
POST /api/diagnosis/recommend
```

**请求体**:
```json
{
    "patientId": 123456,
    "symptoms": [
        {
            "name": "发热",
            "severity": 3,
            "duration": "3天"
        },
        {
            "name": "咳嗽",
            "severity": 2,
            "duration": "1周"
        }
    ],
    "patientInfo": {
        "age": 45,
        "gender": "男",
        "medicalHistory": ["高血压", "糖尿病"]
    },
    "maxRecommendations": 5
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "推荐成功",
    "data": {
        "recommendations": [
            {
                "diagnosisId": 2001,
                "icdCode": "J18.9",
                "name": "肺炎",
                "category": "呼吸系统疾病",
                "confidenceScore": 0.85,
                "matchingSymptoms": ["发热", "咳嗽"],
                "reasoning": "患者症状与肺炎典型表现高度匹配",
                "suggestedTests": ["胸部X线", "血常规", "CRP"]
            },
            {
                "diagnosisId": 2002,
                "icdCode": "J20.9",
                "name": "急性支气管炎",
                "category": "呼吸系统疾病",
                "confidenceScore": 0.72,
                "matchingSymptoms": ["咳嗽"],
                "reasoning": "咳嗽症状符合急性支气管炎特征",
                "suggestedTests": ["胸部X线"]
            }
        ],
        "totalScore": 0.85,
        "riskLevel": "中等"
    }
}
```

### 3. 诊断验证
验证诊断的合理性

```http
POST /api/diagnosis/validate
```

**请求体**:
```json
{
    "patientId": 123456,
    "diagnosisCode": "J18.9",
    "symptoms": ["发热", "咳嗽", "胸痛"],
    "testResults": [
        {
            "testName": "胸部X线",
            "result": "右下肺炎症改变"
        }
    ],
    "doctorId": 789
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "验证完成",
    "data": {
        "valid": true,
        "confidence": 0.92,
        "validationResult": {
            "symptomsMatch": true,
            "testsSupport": true,
            "riskFactors": ["年龄", "既往病史"],
            "warnings": [],
            "suggestions": [
                "建议完善血培养检查",
                "注意观察病情变化"
            ]
        }
    }
}
```

### 4. ICD编码查询
根据ICD编码获取诊断详情

```http
GET /api/diagnosis/icd/{icdCode}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "查询成功",
    "data": {
        "icdCode": "J18.9",
        "name": "肺炎",
        "fullName": "肺炎，未特指",
        "category": "呼吸系统疾病",
        "description": "肺部感染性疾病，病原体未明确...",
        "symptoms": ["发热", "咳嗽", "胸痛", "呼吸困难"],
        "commonCauses": ["细菌感染", "病毒感染"],
        "diagnosticCriteria": ["临床症状", "影像学检查", "实验室检查"],
        "differentialDiagnosis": ["急性支气管炎", "肺结核"]
    }
}
```

## 📈 性能指标

### 响应时间要求
| 接口 | 平均响应时间 | 95%响应时间 | 超时时间 |
|------|-------------|------------|----------|
| 诊断搜索 | < 200ms | < 500ms | 2s |
| 诊断推荐 | < 500ms | < 1s | 3s |
| 诊断验证 | < 300ms | < 800ms | 2s |
| ICD查询 | < 100ms | < 200ms | 1s |

### 并发能力
- **QPS**: 1000+
- **并发连接数**: 500+
- **可用性**: 99.9%

## 🔧 配置参数

### 应用配置
```yaml
# application.yml
diagnosis:
  search:
    max-results: 100
    default-page-size: 10
  recommendation:
    max-recommendations: 10
    min-confidence-score: 0.3
    enable-ai-enhancement: true
  validation:
    strict-mode: false
    require-test-results: false
  cache:
    diagnosis-ttl: 3600  # 1小时
    search-result-ttl: 1800  # 30分钟
```

### 数据库配置
```yaml
spring:
  datasource:
    url: jdbc:mysql://mysql-server:3306/medical_diagnosis
    username: ${DB_USERNAME:diagnosis_user}
    password: ${DB_PASSWORD:diagnosis_pass}
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
  redis:
    host: ${REDIS_HOST:redis-server}
    port: 6379
    database: 2
```

## 🔍 监控告警

### 关键指标
- **请求成功率**: > 99%
- **平均响应时间**: < 500ms
- **错误率**: < 1%
- **推荐准确率**: > 80%

### 告警规则
```yaml
alerts:
  - name: 诊断服务响应时间过长
    condition: avg_response_time > 1000ms
    duration: 5m
    severity: warning
    
  - name: 诊断服务错误率过高  
    condition: error_rate > 5%
    duration: 3m
    severity: critical
    
  - name: 推荐准确率下降
    condition: recommendation_accuracy < 70%
    duration: 10m
    severity: warning
```

## 🧪 测试用例

### 单元测试
```java
@SpringBootTest
class DiagnosisServiceTest {
    
    @Autowired
    private DiagnosisService diagnosisService;
    
    @Test
    void testSearchDiagnosis() {
        // Given
        String keyword = "肺炎";
        String category = "呼吸系统疾病";
        
        // When
        List<Diagnosis> results = diagnosisService.searchDiagnosis(keyword, category);
        
        // Then
        assertThat(results).isNotEmpty();
        assertThat(results.get(0).getName()).contains("肺炎");
    }
    
    @Test
    void testRecommendDiagnosis() {
        // Given
        List<Symptom> symptoms = Arrays.asList(
            new Symptom("发热", 3),
            new Symptom("咳嗽", 2)
        );
        
        // When
        List<DiagnosisRecommendation> recommendations = 
            diagnosisService.recommendDiagnosis(symptoms);
        
        // Then
        assertThat(recommendations).isNotEmpty();
        assertThat(recommendations.get(0).getConfidenceScore()).isGreaterThan(0.5);
    }
}
```

### 集成测试
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(locations = "classpath:application-test.yml")
class DiagnosisControllerIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Test
    void testSearchDiagnosisEndpoint() {
        // When
        ResponseEntity<BaseResponse> response = restTemplate.getForEntity(
            "/api/diagnosis/search?keyword=肺炎", BaseResponse.class);
        
        // Then
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().getCode()).isEqualTo("SUCCESS");
    }
}
```

## 🚀 部署信息

### Docker部署
```dockerfile
FROM openjdk:11-jre-slim

COPY target/diagnosis-service-1.0.0.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "/app.jar"]
```

### Kubernetes部署
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: diagnosis-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: diagnosis-service
  template:
    metadata:
      labels:
        app: diagnosis-service
    spec:
      containers:
      - name: diagnosis-service
        image: medical/diagnosis-service:1.0.0
        ports:
        - containerPort: 8081
        env:
        - name: SPRING_PROFILES_ACTIVE
          value: "prod"
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
```