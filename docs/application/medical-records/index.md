# 病历管理应用 (Medical Records Application)

病历管理应用是应用服务层的核心应用，提供完整的电子病历管理业务流程，整合多个领域服务实现端到端的病历业务功能。

## 🏷️ 应用信息

| 项目 | 信息 |
|------|------|
| **应用名称** | medical-records-application |
| **端口** | 8090 |
| **版本** | v1.5.0 |
| **负责人** | 医疗业务团队 |
| **依赖服务** | diagnosis-service, patient-service, doctor-service, auth-service |

## 🎯 业务职责

### 核心业务流程
- **病历创建流程**: 完整的病历录入、审核、确认流程
- **病历查询流程**: 多维度病历检索和聚合展示
- **病历共享流程**: 跨科室、跨医院的病历共享

### 业务价值
- 提升医生工作效率，减少重复录入
- 保证病历质量和医疗安全
- 支持临床决策和医疗研究
- 满足医保和监管要求

## 🏗️ 业务架构

### 服务编排流程
```mermaid
graph TD
    A[用户请求] --> B{权限验证}
    B -->|通过| C[患者信息获取]
    B -->|拒绝| D[返回无权限错误]
    
    C --> E[症状分析]
    E --> F[诊断推荐]
    F --> G[医生确认诊断]
    G --> H[生成病历]
    H --> I[质控检查]
    I -->|通过| J[保存病历]
    I -->|不通过| K[返回修改建议]
    
    J --> L[发送通知]
    L --> M[完成流程]
```

### 数据聚合模型
```java
public class MedicalRecordAggregateRoot {
    private Long recordId;
    private PatientInfo patient;          // 来自患者服务
    private DoctorInfo doctor;            // 来自医生服务
    private List<Symptom> symptoms;       // 来自症状服务  
    private List<Diagnosis> diagnoses;    // 来自诊断服务
    private List<TestResult> testResults; // 来自检验服务
    private TreatmentPlan treatmentPlan;  // 来自治疗服务
    private QualityControl qualityControl; // 质控信息
    private RecordStatus status;
    private AuditTrail auditTrail;        // 审计轨迹
}
```

## 🔌 业务接口

### 1. 创建病历 - 完整流程
端到端的病历创建业务流程

```http
POST /api/medical-records/create
```

**请求体**:
```json
{
    "patientId": 123456,
    "doctorId": 789012,
    "recordType": "OUTPATIENT",  // OUTPATIENT, INPATIENT, EMERGENCY
    "basicInfo": {
        "chiefComplaint": "胸痛3小时",
        "presentHistory": "患者3小时前无明显诱因出现胸痛...",
        "pastHistory": ["高血压5年", "糖尿病3年"],
        "familyHistory": "父亲有心脏病史",
        "allergicHistory": "无药物过敏史"
    },
    "symptoms": [
        {
            "name": "胸痛",
            "severity": 4,
            "duration": "3小时",
            "character": "压榨性疼痛",
            "location": "胸骨后"
        }
    ],
    "vitalSigns": {
        "temperature": 36.5,
        "bloodPressure": "150/90",
        "heartRate": 88,
        "respiratoryRate": 20,
        "bloodOxygen": 98
    },
    "preliminaryDiagnosis": [
        {
            "diagnosisCode": "I20.9",
            "diagnosisName": "心绞痛",
            "probability": "高度疑似"
        }
    ],
    "treatmentPlan": {
        "orders": ["心电图", "心肌酶谱", "胸片"],
        "medications": [
            {
                "drugName": "硝酸甘油",
                "dosage": "0.5mg",
                "frequency": "舌下含服，必要时"
            }
        ],
        "advice": "避免剧烈运动，定期复查"
    }
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "病历创建成功",
    "data": {
        "recordId": 987654321,
        "recordNumber": "MR20240120001",
        "status": "DRAFT",
        "createTime": "2024-01-20 10:30:00",
        "patient": {
            "patientId": 123456,
            "name": "张三",
            "age": 45,
            "gender": "男",
            "phone": "138****8888"
        },
        "doctor": {
            "doctorId": 789012,
            "name": "李医生",
            "title": "副主任医师",
            "department": "心内科"
        },
        "diagnosisRecommendations": [
            {
                "diagnosisCode": "I20.9",
                "diagnosisName": "心绞痛",
                "confidenceScore": 0.85,
                "reasoning": "症状高度符合心绞痛特征",
                "suggestedTests": ["心电图", "心肌酶谱"]
            },
            {
                "diagnosisCode": "I21.9",
                "diagnosisName": "急性心肌梗死",
                "confidenceScore": 0.65,
                "reasoning": "需排除急性心梗可能",
                "suggestedTests": ["心电图", "肌钙蛋白"]
            }
        ],
        "qualityCheck": {
            "overallScore": 92,
            "issues": [],
            "suggestions": [
                "建议完善既往用药史",
                "建议记录吸烟史"
            ]
        },
        "nextSteps": [
            "完善相关检查",
            "等待检查结果",
            "制定进一步治疗方案"
        ]
    }
}
```

### 2. 病历智能查询
基于多维度条件的智能病历检索

```http
POST /api/medical-records/smart-search
```

**请求体**:
```json
{
    "searchCriteria": {
        "patientInfo": {
            "patientName": "张",
            "idCard": "310***",
            "phone": "138****"
        },
        "doctorInfo": {
            "doctorName": "李医生",
            "department": "心内科"
        },
        "medicalInfo": {
            "diagnosis": "心绞痛",
            "symptoms": ["胸痛", "气短"],
            "medications": ["硝酸甘油"]
        },
        "timeRange": {
            "startDate": "2024-01-01",
            "endDate": "2024-01-31"
        },
        "recordType": "OUTPATIENT",
        "recordStatus": ["COMPLETED", "REVIEWED"]
    },
    "aggregation": {
        "groupBy": ["department", "diagnosis"],
        "metrics": ["count", "avgAge", "genderDistribution"]
    },
    "pagination": {
        "page": 1,
        "size": 20
    }
}
```

**响应示例**:
```json
{
    "code": "SUCCESS",
    "message": "查询成功",
    "data": {
        "records": [
            {
                "recordId": 987654321,
                "recordNumber": "MR20240120001",
                "patientName": "张三",
                "doctorName": "李医生",
                "department": "心内科",
                "primaryDiagnosis": "心绞痛",
                "recordDate": "2024-01-20",
                "status": "COMPLETED",
                "highlights": [
                    "主诉：<em>胸痛</em>3小时",
                    "诊断：<em>心绞痛</em>",
                    "治疗：<em>硝酸甘油</em>舌下含服"
                ]
            }
        ],
        "aggregationResults": {
            "departmentStats": {
                "心内科": 156,
                "急诊科": 89,
                "呼吸科": 67
            },
            "diagnosisStats": {
                "心绞痛": 45,
                "高血压": 32,
                "糖尿病": 28
            },
            "patientDemographics": {
                "avgAge": 52.3,
                "genderDistribution": {
                    "男": 0.6,
                    "女": 0.4
                }
            }
        },
        "totalElements": 312,
        "totalPages": 16,
        "suggestions": [
            "扩大搜索范围到\"心血管疾病\"可能获得更多结果",
            "建议加入\"心电图\"关键词以获得更精确的结果"
        ]
    }
}
```

### 3. 病历统计分析
提供丰富的病历数据统计和分析功能

```http
POST /api/medical-records/analytics
```

**请求体**:
```json
{
    "analysisType": "DEPARTMENT_PERFORMANCE",
    "timeRange": {
        "startDate": "2024-01-01",
        "endDate": "2024-01-31"
    },
    "filters": {
        "departments": ["心内科", "呼吸科"],
        "recordTypes": ["OUTPATIENT", "INPATIENT"],
        "doctorLevels": ["ATTENDING", "SENIOR"]
    },
    "metrics": [
        "RECORD_COUNT",
        "QUALITY_SCORE",
        "COMPLETION_RATE", 
        "TURNAROUND_TIME",
        "PATIENT_SATISFACTION"
    ],
    "groupBy": ["department", "month"],
    "chartType": "LINE_CHART"
}
```

## 🔄 业务流程引擎

### 工作流定义
```java
@Component
public class MedicalRecordWorkflow {
    
    @Autowired
    private WorkflowEngine workflowEngine;
    
    public void startMedicalRecordProcess(MedicalRecordCreateRequest request) {
        
        ProcessDefinition process = ProcessDefinition.builder()
            .processKey("medical-record-creation")
            .version("1.0")
            .build();
            
        // 定义流程步骤
        process.addStep("validate-patient", this::validatePatient)
               .addStep("analyze-symptoms", this::analyzeSymptoms)
               .addStep("recommend-diagnosis", this::recommendDiagnosis)
               .addStep("generate-record", this::generateRecord)
               .addStep("quality-check", this::performQualityCheck)
               .addStep("save-record", this::saveRecord)
               .addStep("send-notifications", this::sendNotifications);
               
        // 启动流程
        ProcessInstance instance = workflowEngine.startProcess(process, request);
    }
    
    private StepResult validatePatient(ProcessContext context) {
        MedicalRecordCreateRequest request = context.getVariable("request");
        PatientInfo patient = patientService.getPatientInfo(request.getPatientId());
        
        if (patient == null) {
            return StepResult.failure("患者不存在");
        }
        
        context.setVariable("patient", patient);
        return StepResult.success();
    }
}
```

### 事件驱动处理
```java
@EventHandler
@Component
public class MedicalRecordEventHandler {
    
    @EventListener
    @Async
    public void handleRecordCreated(MedicalRecordCreatedEvent event) {
        
        // 1. 发送创建通知
        notificationService.sendRecordCreationNotification(event);
        
        // 2. 更新统计数据
        statisticsService.updateDoctorStatistics(event.getDoctorId());
        
        // 3. 触发相关业务流程
        if (event.getRecordType() == RecordType.INPATIENT) {
            inpatientService.initializeInpatientCare(event.getPatientId());
        }
        
        // 4. 数据同步到数据仓库
        dataWarehouseService.syncMedicalRecord(event.getRecordId());
    }
    
    @EventListener
    public void handleQualityCheckCompleted(QualityCheckCompletedEvent event) {
        
        if (event.getScore() < 80) {
            // 质量不达标，发送提醒
            qualityAlertService.sendQualityAlert(event);
        }
        
        // 更新质控统计
        qualityStatisticsService.updateQualityMetrics(event);
    }
}
```


## 🚀 部署架构

### 后端组件化部署拓扑
```yaml
# docker-compose.yml
version: '3.8'
services:
  medical-records-app:
    image: medical/medical-records-application:1.5.0
    ports:
      - "8090:8090"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - NACOS_SERVER_ADDR=nacos:8848
    depends_on:
      - diagnosis-service
      - patient-service
      - doctor-service
    networks:
      - medical-network
      
  diagnosis-service:
    image: medical/diagnosis-service:1.0.0
    networks:
      - medical-network
      
  patient-service:
    image: medical/patient-service:1.0.0
    networks:
      - medical-network
```

### 负载均衡配置
```nginx
upstream medical-records-app {
    server medical-records-1:8090 weight=3;
    server medical-records-2:8090 weight=2;  
    server medical-records-3:8090 weight=1;
    
    # 健康检查
    check interval=30s rise=2 fall=3 timeout=5s;
}

server {
    listen 80;
    server_name medical-records.hospital.com;
    
    location /api/medical-records {
        proxy_pass http://medical-records-app;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```