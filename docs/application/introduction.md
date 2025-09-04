# 应用服务层

应用服务层是后端组件化架构的最高层级，提供完整的业务应用和标准化的医疗工作流程，整合基础组件、基础服务和领域服务，形成开箱即用的医疗业务解决方案。

## 🎯 设计理念

应用服务层整合下层所有服务能力，形成面向最终用户的完整业务功能。专注于业务流程编排和用户体验，让开发者能够快速构建医疗应用的核心业务功能。

## 🏗️ 设计原则

### 业务流程导向
- **端到端**: 提供完整的业务流程，从用户输入到结果输出
- **流程标准化**: 基于医疗行业最佳实践制定标准流程
- **可配置**: 支持不同医疗机构的流程定制需求
- **可监控**: 提供完整的业务流程监控和分析

### 服务编排协调
- **服务组合**: 协调调用多个领域服务完成复杂业务
- **事务管理**: 跨服务的分布式事务处理
- **异常处理**: 统一的业务异常处理和回退机制
- **性能优化**: 服务调用优化和缓存策略

### 用户体验优先
- **响应快速**: 优化用户交互响应时间
- **操作简便**: 简化复杂医疗流程的用户操作
- **错误友好**: 提供清晰的错误提示和处理建议
- **移动适配**: 支持移动端和PC端的一致体验

## 📦 应用分类

### 🏥 病历管理应用 (Medical Records Application)
完整的电子病历管理业务流程

**核心流程**:
- **病历创建流程**: 患者信息录入 → 主诉现病史 → 症状选择 → 诊断确定 → 病历生成
- **病历查询流程**: 条件筛选 → 权限验证 → 数据聚合 → 结果展示
- **病历审核流程**: 病历提交 → 专家审核 → 修改建议 → 最终确认
- **病历统计流程**: 数据采集 → 统计分析 → 报表生成 → 质控评估

**技术实现**:
```java
@RestController
@RequestMapping("/medical-records")
public class MedicalRecordsApplication {
    
    @Autowired
    private PatientService patientService;
    
    @Autowired
    private DiagnosisService diagnosisService;
    
    @Autowired
    private SymptomService symptomService;
    
    /**
     * 病历创建完整流程
     */
    @PostMapping("/create")
    public BaseResponse<MedicalRecordResult> createMedicalRecord(
            @RequestBody MedicalRecordCreateRequest request) {
        
        // 1. 验证患者信息
        PatientInfo patient = patientService.validatePatient(request.getPatientId());
        
        // 2. 症状分析和诊断推荐
        List<DiagnosisRecommendation> recommendations = 
            diagnosisService.recommendBySymptoms(request.getSymptoms());
        
        // 3. 生成病历记录
        MedicalRecord record = buildMedicalRecord(patient, request, recommendations);
        
        // 4. 保存和返回结果
        return medicalRecordService.saveMedicalRecord(record);
    }
    
    /**
     * 病历查询聚合接口
     */
    @GetMapping("/query")
    public BaseResponse<PageResponse<MedicalRecordSummary>> queryMedicalRecords(
            @RequestParam(required = false) String patientName,
            @RequestParam(required = false) String doctorName,
            @RequestParam(required = false) String diagnosis,
            @RequestParam(required = false) String dateRange,
            PageRequest pageRequest) {
        
        // 构建查询条件
        MedicalRecordQueryCondition condition = MedicalRecordQueryCondition.builder()
            .patientName(patientName)
            .doctorName(doctorName)
            .diagnosis(diagnosis)
            .dateRange(dateRange)
            .build();
        
        // 执行复合查询
        return medicalRecordService.queryWithAggregation(condition, pageRequest);
    }
}
```

### 💊 处方管理应用 (Prescription Application)
专业的处方开具和管理业务流程

**标准化流程**:
- **处方开具流程**: 患者选择 → 诊断关联 → 药品选择 → 用法用量 → 合理性检查 → 处方生成
- **处方审核流程**: 药师审核 → 相互作用检查 → 剂量验证 → 审核通过/驳回
- **处方执行流程**: 药房接收 → 调配药品 → 发药确认 → 用药指导
- **处方监管流程**: 数据上报 → 合规检查 → 统计分析 → 监管报告

**中西医结合支持**:
```java
@RestController
@RequestMapping("/prescription")
public class PrescriptionApplication {
    
    /**
     * 智能处方开具
     */
    @PostMapping("/create")
    public BaseResponse<PrescriptionResult> createPrescription(
            @RequestBody PrescriptionCreateRequest request) {
        
        // 1. 获取患者病历和诊断
        PatientDiagnosis diagnosis = diagnosisService.getLatestDiagnosis(request.getPatientId());
        
        // 2. 药品推荐和相互作用检查
        DrugRecommendation recommendation = drugService.recommendDrugs(diagnosis);
        DrugInteractionResult interaction = drugService.checkInteraction(recommendation.getDrugs());
        
        // 3. 生成处方
        Prescription prescription = buildPrescription(request, recommendation, interaction);
        
        // 4. 合理性验证
        PrescriptionValidation validation = prescriptionValidator.validate(prescription);
        
        if (!validation.isValid()) {
            return BaseResponse.error("处方不合理：" + validation.getMessage());
        }
        
        // 5. 保存处方
        return prescriptionService.savePrescription(prescription);
    }
    
    /**
     * 中药处方专用接口
     */
    @PostMapping("/tcm/create")
    public BaseResponse<TCMPrescriptionResult> createTCMPrescription(
            @RequestBody TCMPrescriptionRequest request) {
        
        // 中医特有的处方逻辑
        TCMDiagnosis tcmDiagnosis = tcmService.getPatientTCMDiagnosis(request.getPatientId());
        TCMFormula formula = tcmService.recommendFormula(tcmDiagnosis);
        
        // 中药配伍检查
        TCMCompatibilityResult compatibility = tcmService.checkCompatibility(formula);
        
        return tcmPrescriptionService.createTCMPrescription(request, formula, compatibility);
    }
}
```

### 📋 订单管理应用 (Order Application)
医疗订单的完整管理流程

**订单类型支持**:
- **诊疗订单**: 挂号预约、诊疗费用、检查检验
- **药品订单**: 处方药品、OTC药品
- **服务订单**: 远程咨询、健康管理

**完整生命周期**:
```java
@RestController
@RequestMapping("/order")
public class OrderApplication {
    
    /**
     * 订单创建和支付流程
     */
    @PostMapping("/create")
    public BaseResponse<OrderResult> createOrder(@RequestBody OrderCreateRequest request) {
        
        // 1. 订单基本信息验证
        OrderValidation validation = orderValidator.validate(request);
        if (!validation.isValid()) {
            return BaseResponse.error(validation.getMessage());
        }
        
        // 2. 库存检查和价格计算
        InventoryCheckResult inventory = inventoryService.checkAvailability(request.getItems());
        PriceCalculationResult price = priceService.calculateTotalPrice(request.getItems());
        
        // 3. 创建订单
        Order order = Order.builder()
            .patientId(request.getPatientId())
            .items(request.getItems())
            .totalAmount(price.getTotalAmount())
            .status(OrderStatus.PENDING_PAYMENT)
            .build();
        
        // 4. 保存订单并返回支付信息
        Order savedOrder = orderService.saveOrder(order);
        PaymentInfo paymentInfo = paymentService.createPayment(savedOrder);
        
        return BaseResponse.success(OrderResult.builder()
            .order(savedOrder)
            .paymentInfo(paymentInfo)
            .build());
    }
    
    /**
     * 订单状态跟踪
     */
    @GetMapping("/{orderId}/track")
    public BaseResponse<OrderTrackingInfo> trackOrder(@PathVariable Long orderId) {
        
        // 获取订单详情
        Order order = orderService.getOrderById(orderId);
        
        // 获取物流信息
        LogisticsInfo logistics = logisticsService.getTrackingInfo(order.getTrackingNumber());
        
        // 获取服务进度
        ServiceProgress progress = serviceProgressService.getProgress(orderId);
        
        return BaseResponse.success(OrderTrackingInfo.builder()
            .order(order)
            .logistics(logistics)
            .serviceProgress(progress)
            .build());
    }
}
```


## 💡 后端组件化架构业务应用场景
 
### 多租户病历创建流程策略模式案例

在多租户医疗系统中，不同的医疗机构对病历创建流程有着不同的业务需求。通过策略模式，我们可以灵活支持各租户的个性化需求，同时保持代码的可维护性和扩展性。

#### 🎯 多租户需求差异分析

**公立医院（租户A）**：
- 严格按照国家标准病历格式
- 必须包含完整的主诉、现病史、既往史
- 需要三级医师查房记录
- 强制药物过敏史检查

**民营专科医院（租户B）**：
- 简化病历格式，注重效率
- 专科特殊字段（如美容项目记录）
- 客户满意度评分集成
- 个性化诊疗方案推荐

**互联网医院（租户C）**：
- 完全数字化病历
- 视频问诊记录集成
- AI辅助诊断建议
- 远程监测数据整合

#### 🏗️ 策略模式架构设计

```java
/**
 * 病历创建策略接口
 */
public interface MedicalRecordCreationStrategy {
    
    /**
     * 验证患者信息
     */
    PatientValidationResult validatePatient(PatientInfo patient, String tenantId);
    
    /**
     * 构建病历模板
     */
    MedicalRecordTemplate buildTemplate(String tenantId);
    
    /**
     * 处理特殊字段
     */
    Map<String, Object> processSpecialFields(MedicalRecordCreateRequest request, String tenantId);
    
    /**
     * 执行业务规则验证
     */
    ValidationResult validateBusinessRules(MedicalRecord record, String tenantId);
    
    /**
     * 后置处理（如通知、集成等）
     */
    void postProcess(MedicalRecord record, String tenantId);
}

/**
 * 策略工厂
 */
@Component
public class MedicalRecordStrategyFactory {
    
    private final Map<String, MedicalRecordCreationStrategy> strategies = new HashMap<>();
    
    @PostConstruct
    public void init() {
        strategies.put("PUBLIC_HOSPITAL", new PublicHospitalStrategy());
        strategies.put("PRIVATE_SPECIALIST", new PrivateSpecialistStrategy());
        strategies.put("INTERNET_HOSPITAL", new InternetHospitalStrategy());
    }
    
    public MedicalRecordCreationStrategy getStrategy(String tenantType) {
        return strategies.get(tenantType);
    }
}
```

#### 📋 具体策略实现

```java
/**
 * 公立医院策略实现
 */
@Component
public class PublicHospitalStrategy implements MedicalRecordCreationStrategy {
    
    @Override
    public PatientValidationResult validatePatient(PatientInfo patient, String tenantId) {
        // 公立医院：严格身份验证，必须有医保卡
        if (StringUtils.isEmpty(patient.getInsuranceCardNumber())) {
            return PatientValidationResult.error("公立医院就诊必须提供医保卡号");
        }
        
        // 验证身份证真实性
        if (!identityService.validateIdentityCard(patient.getIdCard())) {
            return PatientValidationResult.error("身份证号码无效");
        }
        
        return PatientValidationResult.success();
    }
    
    @Override
    public MedicalRecordTemplate buildTemplate(String tenantId) {
        return MedicalRecordTemplate.builder()
            .includeChiefComplaint(true)
            .includePresentIllness(true)
            .includePastHistory(true)
            .includeAllergyHistory(true)
            .includeFamilyHistory(true)
            .includePhysicalExam(true)
            .includeAuxiliaryExam(true)
            .includeDiagnosis(true)
            .includeTreatmentPlan(true)
            .includeDoctorRounds(true) // 公立医院特有：三级查房
            .build();
    }
    
    @Override
    public Map<String, Object> processSpecialFields(MedicalRecordCreateRequest request, String tenantId) {
        Map<String, Object> specialFields = new HashMap<>();
        
        // 公立医院特殊字段
        specialFields.put("insuranceType", request.getInsuranceType());
        specialFields.put("referralSource", request.getReferralSource());
        specialFields.put("nationalStandardDiagnosisCode", request.getDiagnosisCode());
        
        return specialFields;
    }
    
    @Override
    public ValidationResult validateBusinessRules(MedicalRecord record, String tenantId) {
        List<String> errors = new ArrayList<>();
        
        // 公立医院业务规则
        if (StringUtils.isEmpty(record.getChiefComplaint())) {
            errors.add("主诉不能为空");
        }
        
        if (StringUtils.isEmpty(record.getPresentIllness())) {
            errors.add("现病史不能为空");
        }
        
        if (record.getDiagnosis() == null || record.getDiagnosis().isEmpty()) {
            errors.add("诊断不能为空");
        }
        
        // 药物过敏史强制检查
        if (!record.getAllergyHistory().isChecked()) {
            errors.add("必须完成药物过敏史检查");
        }
        
        return errors.isEmpty() ? 
            ValidationResult.success() : 
            ValidationResult.error(String.join(", ", errors));
    }
    
    @Override
    public void postProcess(MedicalRecord record, String tenantId) {
        // 公立医院后置处理
        // 1. 上报国家卫健委数据
        healthCommissionService.reportData(record);
        
        // 2. 触发医保结算
        insuranceService.initiateSettlement(record.getPatientId(), record.getId());
        
        // 3. 质控评分
        qualityControlService.evaluateRecord(record);
    }
}

/**
 * 民营专科医院策略实现
 */
@Component
public class PrivateSpecialistStrategy implements MedicalRecordCreationStrategy {
    
    @Override
    public PatientValidationResult validatePatient(PatientInfo patient, String tenantId) {
        // 民营医院：相对宽松，重点关注联系方式
        if (StringUtils.isEmpty(patient.getPhoneNumber())) {
            return PatientValidationResult.error("联系电话不能为空");
        }
        
        return PatientValidationResult.success();
    }
    
    @Override
    public MedicalRecordTemplate buildTemplate(String tenantId) {
        return MedicalRecordTemplate.builder()
            .includeChiefComplaint(true)
            .includePresentIllness(true)
            .includePastHistory(false) // 简化：可选
            .includeAllergyHistory(true)
            .includeFamilyHistory(false) // 简化：可选
            .includePhysicalExam(true)
            .includeAuxiliaryExam(false) // 简化：按需
            .includeDiagnosis(true)
            .includeTreatmentPlan(true)
            .includeDoctorRounds(false) // 民营医院：无三级查房
            .includeCustomerSatisfaction(true) // 特有：客户满意度
            .includeSpecialtyFields(true) // 特有：专科字段
            .build();
    }
    
    @Override
    public Map<String, Object> processSpecialFields(MedicalRecordCreateRequest request, String tenantId) {
        Map<String, Object> specialFields = new HashMap<>();
        
        // 民营医院特殊字段
        if (request.getSpecialtyType().equals("COSMETIC")) {
            specialFields.put("treatmentArea", request.getTreatmentArea());
            specialFields.put("expectedEffect", request.getExpectedEffect());
            specialFields.put("riskDisclosure", request.getRiskDisclosure());
        }
        
        specialFields.put("servicePackage", request.getServicePackage());
        specialFields.put("paymentMethod", request.getPaymentMethod());
        
        return specialFields;
    }
    
    @Override
    public ValidationResult validateBusinessRules(MedicalRecord record, String tenantId) {
        List<String> errors = new ArrayList<>();
        
        // 民营医院业务规则（相对宽松）
        if (StringUtils.isEmpty(record.getChiefComplaint())) {
            errors.add("主诉不能为空");
        }
        
        if (record.getDiagnosis() == null || record.getDiagnosis().isEmpty()) {
            errors.add("诊断不能为空");
        }
        
        // 特殊检查：美容项目必须有风险告知
        if (record.getSpecialtyType().equals("COSMETIC") && 
            !record.getRiskDisclosure().isAcknowledged()) {
            errors.add("美容项目必须完成风险告知确认");
        }
        
        return errors.isEmpty() ? 
            ValidationResult.success() : 
            ValidationResult.error(String.join(", ", errors));
    }
    
    @Override
    public void postProcess(MedicalRecord record, String tenantId) {
        // 民营医院后置处理
        // 1. 发送客户满意度调查
        customerSatisfactionService.sendSurvey(record.getPatientId(), record.getId());
        
        // 2. 触发个性化推荐
        recommendationService.generatePersonalizedPlan(record);
        
        // 3. CRM系统集成
        crmService.updateCustomerRecord(record);
    }
}

/**
 * 互联网医院策略实现
 */
@Component
public class InternetHospitalStrategy implements MedicalRecordCreationStrategy {
    
    @Override
    public PatientValidationResult validatePatient(PatientInfo patient, String tenantId) {
        // 互联网医院：实名认证 + 人脸识别
        if (!realNameService.isVerified(patient.getIdCard())) {
            return PatientValidationResult.error("请完成实名认证");
        }
        
        if (!faceRecognitionService.isVerified(patient.getUserId())) {
            return PatientValidationResult.error("请完成人脸识别验证");
        }
        
        return PatientValidationResult.success();
    }
    
    @Override
    public MedicalRecordTemplate buildTemplate(String tenantId) {
        return MedicalRecordTemplate.builder()
            .includeChiefComplaint(true)
            .includePresentIllness(true)
            .includePastHistory(true)
            .includeAllergyHistory(true)
            .includeFamilyHistory(false)
            .includePhysicalExam(false) // 互联网：无法体检
            .includeAuxiliaryExam(true)
            .includeDiagnosis(true)
            .includeTreatmentPlan(true)
            .includeDoctorRounds(false)
            .includeVideoConsultation(true) // 特有：视频问诊
            .includeAIDiagnosis(true) // 特有：AI辅助
            .includeRemoteMonitoring(true) // 特有：远程监测
            .build();
    }
    
    @Override
    public Map<String, Object> processSpecialFields(MedicalRecordCreateRequest request, String tenantId) {
        Map<String, Object> specialFields = new HashMap<>();
        
        // 互联网医院特殊字段
        specialFields.put("videoSessionId", request.getVideoSessionId());
        specialFields.put("aiDiagnosisResult", request.getAiDiagnosisResult());
        specialFields.put("remoteMonitoringData", request.getMonitoringData());
        specialFields.put("consultationType", request.getConsultationType()); // 首诊/复诊
        
        return specialFields;
    }
    
    @Override
    public ValidationResult validateBusinessRules(MedicalRecord record, String tenantId) {
        List<String> errors = new ArrayList<>();
        
        // 互联网医院业务规则
        if (StringUtils.isEmpty(record.getChiefComplaint())) {
            errors.add("主诉不能为空");
        }
        
        if (record.getDiagnosis() == null || record.getDiagnosis().isEmpty()) {
            errors.add("诊断不能为空");
        }
        
        // 特殊检查：首诊患者必须有AI辅助诊断
        if (record.getConsultationType().equals("FIRST_VISIT") && 
            record.getAiDiagnosisResult() == null) {
            errors.add("首诊患者必须进行AI辅助诊断");
        }
        
        // 视频问诊记录检查
        if (StringUtils.isEmpty(record.getVideoSessionId())) {
            errors.add("缺少视频问诊记录");
        }
        
        return errors.isEmpty() ? 
            ValidationResult.success() : 
            ValidationResult.error(String.join(", ", errors));
    }
    
    @Override
    public void postProcess(MedicalRecord record, String tenantId) {
        // 互联网医院后置处理
        // 1. 处理电子处方流转
        ePrescriptionService.processFlow(record);
        
        // 2. 启动远程随访计划
        followUpService.createRemoteFollowUpPlan(record);
        
        // 3. 同步到患者移动端
        mobileAppService.syncToPatientApp(record);
        
        // 4. 触发智能健康管理
        healthManagementService.updateHealthProfile(record);
    }
}
```

#### 🔄 应用服务层集成

```java
/**
 * 多租户病历创建应用服务
 */
@RestController
@RequestMapping("/medical-records")
public class MultiTenantMedicalRecordApplication {
    
    @Autowired
    private MedicalRecordStrategyFactory strategyFactory;
    
    @Autowired
    private TenantConfigService tenantConfigService;
    
    /**
     * 多租户病历创建统一接口
     */
    @PostMapping("/create")
    public BaseResponse<MedicalRecordResult> createMedicalRecord(
            @RequestBody MedicalRecordCreateRequest request,
            @RequestHeader("Tenant-Id") String tenantId) {
        
        try {
            // 1. 获取租户配置
            TenantConfig tenantConfig = tenantConfigService.getTenantConfig(tenantId);
            if (tenantConfig == null) {
                return BaseResponse.error("无效的租户ID");
            }
            
            // 2. 选择对应的策略
            MedicalRecordCreationStrategy strategy = 
                strategyFactory.getStrategy(tenantConfig.getTenantType());
            if (strategy == null) {
                return BaseResponse.error("不支持的租户类型：" + tenantConfig.getTenantType());
            }
            
            // 3. 执行策略流程
            
            // 3.1 患者验证
            PatientValidationResult patientValidation = 
                strategy.validatePatient(request.getPatient(), tenantId);
            if (!patientValidation.isValid()) {
                return BaseResponse.error("患者验证失败：" + patientValidation.getMessage());
            }
            
            // 3.2 构建病历模板
            MedicalRecordTemplate template = strategy.buildTemplate(tenantId);
            
            // 3.3 处理特殊字段
            Map<String, Object> specialFields = 
                strategy.processSpecialFields(request, tenantId);
            
            // 3.4 创建病历记录
            MedicalRecord record = buildMedicalRecord(request, template, specialFields, tenantId);
            
            // 3.5 业务规则验证
            ValidationResult validation = strategy.validateBusinessRules(record, tenantId);
            if (!validation.isValid()) {
                return BaseResponse.error("业务规则验证失败：" + validation.getMessage());
            }
            
            // 3.6 保存病历
            MedicalRecord savedRecord = medicalRecordService.saveMedicalRecord(record);
            
            // 3.7 后置处理
            strategy.postProcess(savedRecord, tenantId);
            
            // 4. 返回结果
            return BaseResponse.success(MedicalRecordResult.builder()
                .record(savedRecord)
                .tenantSpecificData(specialFields)
                .validationScore(validation.getScore())
                .build());
                
        } catch (Exception e) {
            log.error("病历创建失败，租户：{}, 错误：{}", tenantId, e.getMessage(), e);
            return BaseResponse.error("病历创建失败：" + e.getMessage());
        }
    }
    
    /**
     * 构建病历记录的通用逻辑
     */
    private MedicalRecord buildMedicalRecord(MedicalRecordCreateRequest request, 
                                           MedicalRecordTemplate template, 
                                           Map<String, Object> specialFields,
                                           String tenantId) {
        
        MedicalRecord.Builder builder = MedicalRecord.builder()
            .tenantId(tenantId)
            .patientId(request.getPatientId())
            .doctorId(request.getDoctorId())
            .visitTime(LocalDateTime.now())
            .specialFields(specialFields);
        
        // 根据模板构建字段
        if (template.isIncludeChiefComplaint()) {
            builder.chiefComplaint(request.getChiefComplaint());
        }
        
        if (template.isIncludePresentIllness()) {
            builder.presentIllness(request.getPresentIllness());
        }
        
        if (template.isIncludePastHistory()) {
            builder.pastHistory(request.getPastHistory());
        }
        
        // ... 其他字段构建
        
        return builder.build();
    }
}
```

#### 💡 策略模式优势

1. **灵活性**：新增租户类型时，只需实现新的策略类，无需修改现有代码
2. **可维护性**：每个租户的业务逻辑独立封装，互不影响
3. **可测试性**：可以针对每个策略单独进行单元测试
4. **可扩展性**：支持动态添加新的业务规则和处理逻辑

#### 🔧 配置示例

```yaml
# 租户配置示例
tenants:
  tenant_001:
    name: "北京市第一人民医院"
    type: "PUBLIC_HOSPITAL"
    config:
      strictValidation: true
      requireInsurance: true
      enableQualityControl: true
      
  tenant_002:
    name: "美丽人生整形医院"
    type: "PRIVATE_SPECIALIST"
    specialtyType: "COSMETIC"
    config:
      customerSatisfactionEnabled: true
      riskDisclosureRequired: true
      
  tenant_003:
    name: "好大夫在线医院"
    type: "INTERNET_HOSPITAL"
    config:
      aiDiagnosisEnabled: true
      remoteMonitoringEnabled: true
      videoConsultationRequired: true
```

这种设计模式确保了系统既能满足不同租户的个性化需求，又保持了良好的代码结构和可维护性。

