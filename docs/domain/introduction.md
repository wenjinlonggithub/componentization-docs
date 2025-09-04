# 领域服务层

领域服务层是针对医疗健康领域的专业化后端组件化，封装了丰富的医疗业务逻辑和领域知识，构建医疗业务的核心能力。

## 🎯 设计理念

领域服务层专注于医疗场景的特定需求，将复杂的医疗业务逻辑封装成独立的后端组件化，确保医疗应用的专业性和规范性。每个服务围绕一个明确的医疗业务域，提供完整的业务能力。

## 🏗️ 设计原则

### 领域服务设计 
- **业务导向**: 围绕医疗业务领域组织服务边界，确保业务准确性
- **统一语言**: 使用标准医学术语和编码体系
- **边界上下文**: 明确定义服务的业务边界和职责

### 医疗标准化
- **数据规范**: 遵循医疗行业数据标准 (ICD-10等)
- **术语统一**: 使用标准医学术语和编码

### 服务自治性
- **独立部署**: 每个领域服务可独立开发、测试和部署
- **数据独立**: 拥有独立的数据存储和管理
- **API清晰**: 通过明确定义的API与其他服务通信

## 📦 服务分类

### 👨‍⚕️ 医护人员服务

**医生服务 (Doctor Service)**
- 医生信息管理 (基本信息、资质认证、专业背景)
- 执业资格验证和管理
- 专家号源和排班管理
- 医生评价和声誉管理
 

```java
@RestController
@RequestMapping("/doctor")
public class DoctorController {
    
    @GetMapping("/{doctorId}")
    public BaseResponse<DoctorInfo> getDoctorInfo(@PathVariable Long doctorId);
    
    @PostMapping("/schedule")
    public BaseResponse<Void> updateSchedule(@RequestBody ScheduleRequest request);
    
    @GetMapping("/speciality/{speciality}")
    public BaseResponse<List<DoctorInfo>> getDoctorsBySpeciality(@PathVariable String speciality);
}
```

### 🏥 患者管理服务

**患者服务 (Patient Service)**
- 患者基本信息管理
- 医疗档案和病史记录
- 患者隐私保护机制

**健康档案服务 (Health Record Service)**
- 电子健康档案管理
- 健康数据采集和分析
- 体检报告管理
- 慢病管理档案

```java
@RestController  
@RequestMapping("/patient")
public class PatientController {
    
    @PostMapping("/register")
    public BaseResponse<PatientInfo> registerPatient(@RequestBody PatientRequest request);
    
    @GetMapping("/{patientId}/history")
    public BaseResponse<List<MedicalHistory>> getMedicalHistory(@PathVariable Long patientId);
    
    @PostMapping("/{patientId}/health-record")
    public BaseResponse<Void> addHealthRecord(@PathVariable Long patientId, @RequestBody HealthRecord record);
}
```

### 🔍 医疗核心服务
专业的医疗知识和数据管理服务，确保医疗数据的准确性和标准化

**诊断服务 (Diagnosis Service)**
- 疾病诊断知识库管理
- ICD-10/ICD-11 诊断编码
- 诊断决策支持系统
- 诊断质量控制和审核

**症状服务 (Symptom Service)**  
- 症状库管理和维护
- 症状分类和关联分析
- 症状严重程度评估
- 症状变化追踪记录

**疾病服务 (Disease Service)**
- 疾病知识库和分类管理
- 疾病流行病学数据
- 疾病诊疗指南管理
- 罕见病识别和管理

**病史服务 (Medical History Service)**
- 既往病史标准化管理
- 家族病史遗传风险评估
- 过敏史和用药史管理

```java
@RestController
@RequestMapping("/diagnosis")  
public class DiagnosisController {
    
    @GetMapping("/search")
    public BaseResponse<List<DiagnosisItem>> searchDiagnosis(@RequestParam String keyword);
    
    @GetMapping("/icd10/{code}")
    public BaseResponse<DiagnosisDetail> getDiagnosisByICD(@PathVariable String code);
    
    @PostMapping("/validate")
    public BaseResponse<ValidationResult> validateDiagnosis(@RequestBody DiagnosisRequest request);
}
```

### 💊 处方药品服务

**处方服务 (Prescription Service)**
- 电子处方创建和管理
- 处方合理性检查
- 用药指导和相互作用分析
- 处方执行状态跟踪

**药品服务 (Drug Service)**
- 药品基础信息管理
- 药品分类和规格管理
- 药品相互作用检查
- 药品库存

**用药服务 (Medication Service)**
- 用药方案制定和优化
- 不良反应监测和上报
- 个体化用药建议

## 🔧 技术实现

### 数据模型设计
```java
@Entity
@Table(name = "medical_diagnosis")
public class Diagnosis {
    @Id
    private Long id;
    
    @Column(name = "icd_code")
    private String icdCode;  // ICD-10编码
    
    @Column(name = "diagnosis_name")
    private String diagnosisName;
    
    @Column(name = "category")
    private String category;  // 诊断分类
    
    @Column(name = "severity_level")
    private Integer severityLevel;  // 严重程度
    
    // 其他字段...
}
```

### 业务逻辑封装
```java
@Service
public class DiagnosisService {
    
    @Autowired
    private DiagnosisRepository diagnosisRepository;
    
    @Autowired
    private MedicalKnowledgeClient knowledgeClient;
    
    public List<DiagnosisItem> searchDiagnosis(String keyword, String category) {
        // 1. 本地数据库搜索
        List<Diagnosis> localResults = diagnosisRepository.findByKeyword(keyword);
        
        // 2. 调用医学知识库
        List<DiagnosisItem> knowledgeResults = knowledgeClient.searchDiagnosis(keyword);
        
        // 3. 合并和排序结果
        return mergeDiagnosisResults(localResults, knowledgeResults);
    }
    
    public ValidationResult validateDiagnosis(DiagnosisRequest request) {
        // 医学规则验证逻辑
        return medicalRuleEngine.validate(request);
    }
}
```

### 集成医疗标准
```java
@Configuration
public class MedicalStandardConfig {
    
    @Bean
    public ICD10Service icd10Service() {
        return new ICD10Service();
    }
    
    @Bean
    public HL7FHIRService fhirService() {
        return new HL7FHIRService();
    }
    
    @Bean
    public MedicalTerminologyService terminologyService() {
        return new MedicalTerminologyService();
    }
}
```

## 💡 使用场景

### 诊断辅助决策
```java
// 基于症状推荐可能的诊断
@GetMapping("/recommend")
public BaseResponse<List<DiagnosisRecommendation>> recommendDiagnosis(
        @RequestParam List<String> symptoms,
        @RequestParam String patientProfile) {
    
    DiagnosisRequest request = new DiagnosisRequest();
    request.setSymptoms(symptoms);
    request.setPatientProfile(patientProfile);
    
    return diagnosisService.recommendDiagnosis(request);
}
```

### 处方合理性检查
```java
// 检查处方的合理性和安全性
@PostMapping("/validate")
public BaseResponse<PrescriptionValidation> validatePrescription(
        @RequestBody PrescriptionRequest request) {
    
    // 1. 药物相互作用检查
    DrugInteractionResult interaction = drugService.checkInteraction(request.getDrugs());
    
    // 2. 剂量合理性检查  
    DosageValidation dosage = dosageService.validateDosage(request);
    
    // 3. 禁忌症检查
    ContraindicationResult contraindication = 
        contraindicationService.checkContraindication(request.getPatientId(), request.getDrugs());
    
    return PrescriptionValidation.builder()
        .interaction(interaction)
        .dosage(dosage)
        .contraindication(contraindication)
        .build();
}
```

### 患者画像构建
```java
// 构建患者的医疗健康画像
@GetMapping("/{patientId}/profile")
public BaseResponse<PatientProfile> buildPatientProfile(@PathVariable Long patientId) {
    
    // 汇聚多个领域服务的数据
    PatientInfo basicInfo = patientService.getPatientInfo(patientId);
    List<MedicalHistory> history = historyService.getMedicalHistory(patientId);
    List<Diagnosis> diagnoses = diagnosisService.getPatientDiagnoses(patientId);
    List<Prescription> prescriptions = prescriptionService.getPatientPrescriptions(patientId);
    
    return PatientProfile.builder()
        .basicInfo(basicInfo)
        .medicalHistory(history)
        .diagnoses(diagnoses)
        .prescriptions(prescriptions)
        .build();
}
```

