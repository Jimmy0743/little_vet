/**
 * 游戏数据模块
 * 包含宠物、工具、治疗方案、疾病等游戏数据
 */

// 宠物数据
export const PETS = {
  dog: [
    { name: '小白', breed: '金毛犬', age: '3岁', gender: '雄性', emoji: '🐶' },
    { name: '豆豆', breed: '柯基犬', age: '2岁', gender: '雌性', emoji: '🐕' },
    { name: '巧克力', breed: '拉布拉多', age: '5岁', gender: '雄性', emoji: '🐩' },
    { name: '汤圆', breed: '比熊犬', age: '1岁', gender: '雌性', emoji: '🐕‍🦺' },
    { name: '黑皮', breed: '边境牧羊犬', age: '4岁', gender: '雄性', emoji: '🐶' }
  ],
  cat: [
    { name: '咪咪', breed: '英国短毛猫', age: '2岁', gender: '雌性', emoji: '🐱' },
    { name: '橘子', breed: '橘猫', age: '3岁', gender: '雄性', emoji: '🐈' },
    { name: '雪球', breed: '布偶猫', age: '4岁', gender: '雌性', emoji: '🐈‍⬛' },
    { name: '煤球', breed: '黑猫', age: '5岁', gender: '雄性', emoji: '🐱' },
    { name: '糯米', breed: '美短猫', age: '1岁', gender: '雌性', emoji: '🐈' }
  ]
};

// 检查工具
export const TOOLS = [
  { id: 'temp',     name: '体温计',   emoji: '🌡️', desc: '测量体温',     color: 'red' },
  { id: 'stetho',   name: '听诊器',   emoji: '🩺', desc: '听心肺',       color: 'blue' },
  { id: 'eye',      name: '眼底镜',   emoji: '👁️', desc: '检查眼睛',     color: 'purple' },
  { id: 'ear',      name: '耳镜',     emoji: '👂', desc: '检查耳道',     color: 'orange' },
  { id: 'mouth',    name: '口腔检查', emoji: '🦷', desc: '查看口腔',     color: 'pink' },
  { id: 'skin',     name: '皮肤检查', emoji: '🧴', desc: '查看皮毛',     color: 'yellow' },
  { id: 'blood',    name: '血常规',   emoji: '💉', desc: '抽血化验',     color: 'rose' },
  { id: 'xray',     name: 'X光机',    emoji: '🩻', desc: '影像检查',     color: 'gray' },
  { id: 'palpate',  name: '触诊',     emoji: '👋', desc: '触摸腹部',     color: 'green' }
];

// 治疗方案
export const TREATMENTS = {
  rest:        { name: '休息观察 + 多喝水', emoji: '💧', hardName: '保守治疗 + 静脉补液' },
  antibiotic:  { name: '抗生素治疗',         emoji: '💊', hardName: '阿莫西林克拉维酸' },
  antiviral:   { name: '抗病毒药物',         emoji: '🧪', hardName: '更昔洛韦 + 干扰素' },
  deworming:   { name: '驱虫药',             emoji: '🪱', hardName: '芬苯达唑 + 吡喹酮' },
  vaccine:     { name: '注射疫苗',           emoji: '💉', hardName: '多联疫苗 + 狂犬疫苗' },
  diet:        { name: '调整饮食 + 益生菌',  emoji: '🥣', hardName: '处方粮 + 双歧杆菌' },
  surgery:     { name: '外科手术',           emoji: '🔪', hardName: '剖腹探查 + 组织切除' },
  earClean:    { name: '耳道清洁 + 滴耳液',  emoji: '🧼', hardName: '洗耳 + 特比萘芬滴耳液' },
  eyeDrop:     { name: '消炎眼药水',         emoji: '👁️', hardName: '氧氟沙星滴眼液 + 更昔洛韦眼用凝胶' },
  skinOintment:{ name: '抗真菌药膏',         emoji: '🧴', hardName: '酮康唑软膏 + 伊曲康唑口服' },
  dental:      { name: '洁牙 + 口腔护理',    emoji: '🪥', hardName: '超声波洁牙 + 牙周上药' },
  fluid:       { name: '静脉输液 + 退烧',    emoji: '💉', hardName: '林格氏液 + 美洛昔康' },
  insulin:     { name: '胰岛素注射',         emoji: '💉', hardName: '甘精胰岛素 + 血糖监测' }
};

// 诊断选项
export const DIAGNOSIS_OPTIONS = {
  cold:           '普通感冒（上呼吸道感染）',
  pneumonia:      '肺炎',
  kennel_cough:   '犬窝咳',
  parvo:          '犬细小病毒',
  gastritis:      '急性胃炎',
  worms:          '肠道寄生虫',
  ear_infection:  '细菌性外耳炎',
  ear_mite:       '耳螨',
  allergy:        '过敏反应',
  fungal:         '真菌性皮肤病',
  flea:           '跳蚤感染',
  dental:         '牙周炎',
  feline_uri:     '猫鼻支（猫疱疹）',
  cat_flu:        '猫流感',
  flutd:          '猫下泌尿道综合症',
  hairball:       '毛球症',
  diabetes:       '糖尿病'
};

// 疾病库
export const DISEASES = [
  // ============ 狗 ============
  {
    species: 'dog',
    id: 'dog_cold',
    name: '犬感冒（上呼吸道感染）',
    complaint: '它最近一直打喷嚏，还流鼻涕，看起来没什么精神…',
    symptoms: ['频繁打喷嚏', '流清鼻涕', '轻度咳嗽', '精神不佳'],
    findings: {
      temp: '体温 39.5°C（轻度发烧）',
      stetho: '心肺音清晰，呼吸略急促',
      mouth: '咽喉轻微充血',
      eye: '眼睛无异常',
      ear: '耳道清洁',
      skin: '皮毛正常',
      blood: '白细胞略升高',
      xray: '胸片正常',
      palpate: '腹部触诊无异常'
    },
    keyTools: ['temp', 'stetho', 'mouth'],
    correctDiagnosis: 'cold',
    correctTreatment: 'rest',
    options: ['cold', 'pneumonia', 'kennel_cough', 'parvo'],
    explain: '上呼吸道感染就像我们人感冒，多休息、保暖、补水即可康复。注意避免与其他病犬接触。'
  },
  {
    species: 'dog',
    id: 'dog_parvo',
    name: '犬细小病毒',
    complaint: '它今天又吐又拉，便便里好像还有血，吓死我了！',
    symptoms: ['剧烈呕吐', '血便/腹泻', '严重食欲不振', '极度精神萎靡'],
    findings: {
      temp: '体温 40.1°C（高烧）',
      stetho: '心率加快',
      palpate: '腹部疼痛敏感',
      blood: '白细胞极低，提示病毒感染',
      mouth: '黏膜苍白脱水',
      xray: '肠道气体增多',
      eye: '眼神呆滞',
      ear: '耳道正常',
      skin: '皮肤弹性差（脱水）'
    },
    keyTools: ['temp', 'blood', 'palpate'],
    correctDiagnosis: 'parvo',
    correctTreatment: 'antiviral',
    options: ['cold', 'gastritis', 'parvo', 'worms'],
    explain: '犬细小病毒是幼犬高致死率传染病！需立即隔离 + 抗病毒 + 补液。预防关键是按时接种疫苗。'
  },
  {
    species: 'dog',
    id: 'dog_ear',
    name: '犬外耳炎',
    complaint: '它最近老是甩头，还用爪子挠耳朵，耳朵里有臭味。',
    symptoms: ['频繁甩头', '抓挠耳朵', '耳道异味', '耳朵红肿'],
    findings: {
      ear: '耳道大量褐色分泌物，红肿明显',
      temp: '体温正常',
      skin: '耳廓周围皮肤抓伤',
      stetho: '心肺正常',
      mouth: '口腔正常',
      eye: '眼睛正常',
      blood: '基本正常',
      xray: '无需此检查',
      palpate: '触碰耳部时疼痛'
    },
    keyTools: ['ear', 'skin'],
    correctDiagnosis: 'ear_infection',
    correctTreatment: 'earClean',
    options: ['ear_infection', 'ear_mite', 'allergy', 'cold'],
    explain: '外耳炎多由细菌或耳螨引发，定期清洁耳道、保持干燥可以预防。垂耳犬种更容易发生哦！'
  },
  {
    species: 'dog',
    id: 'dog_skin',
    name: '犬真菌性皮肤病',
    complaint: '它身上有一块块圆形的脱毛，还总是抓痒。',
    symptoms: ['圆形脱毛斑', '皮肤发红瘙痒', '皮屑增多', '频繁抓挠'],
    findings: {
      skin: '皮肤可见环形脱毛区，伍德氏灯下荧光阳性',
      temp: '体温正常',
      ear: '耳道正常',
      blood: '基本正常',
      stetho: '心肺正常',
      mouth: '口腔正常',
      eye: '眼睛正常',
      xray: '无需',
      palpate: '腹部正常'
    },
    keyTools: ['skin'],
    correctDiagnosis: 'fungal',
    correctTreatment: 'skinOintment',
    options: ['fungal', 'allergy', 'flea', 'ear_infection'],
    explain: '真菌（如犬小孢子菌）会人犬共患！需局部抗真菌药膏，严重时口服药。注意环境消毒。'
  },
  {
    species: 'dog',
    id: 'dog_worm',
    name: '犬肠道寄生虫',
    complaint: '它最近吃得不少但越来越瘦，便便里看到白色小虫…',
    symptoms: ['消瘦', '腹胀', '便便有虫', '偶尔呕吐'],
    findings: {
      palpate: '腹部胀大有硬块感',
      blood: '嗜酸性粒细胞升高',
      temp: '体温正常',
      stetho: '心肺正常',
      mouth: '口腔正常',
      skin: '皮毛粗糙',
      eye: '眼睛正常',
      ear: '耳道正常',
      xray: '腹部见可疑寄生虫影像'
    },
    keyTools: ['palpate', 'blood'],
    correctDiagnosis: 'worms',
    correctTreatment: 'deworming',
    options: ['worms', 'gastritis', 'parvo', 'cold'],
    explain: '蛔虫、绦虫等寄生虫常见于幼犬。建议每3个月驱一次虫，保持环境清洁。'
  },
  {
    species: 'dog',
    id: 'dog_dental',
    name: '犬牙周炎',
    complaint: '它最近口臭很严重，吃硬粮也变慢了。',
    symptoms: ['严重口臭', '牙龈红肿', '咀嚼困难', '流口水'],
    findings: {
      mouth: '牙结石明显，牙龈红肿出血',
      temp: '体温正常',
      stetho: '心肺正常',
      blood: '轻度炎症',
      skin: '正常',
      ear: '正常',
      eye: '正常',
      xray: '牙根周围骨质吸收',
      palpate: '颌下淋巴结轻度肿大'
    },
    keyTools: ['mouth'],
    correctDiagnosis: 'dental',
    correctTreatment: 'dental',
    options: ['dental', 'gastritis', 'cold', 'fungal'],
    explain: '牙周病若不治疗会引发心脏、肾脏疾病！建议每年洁牙，平时给狗刷牙或用洁齿零食。'
  },

  // ============ 猫 ============
  {
    species: 'cat',
    id: 'cat_uri',
    name: '猫鼻支（疱疹病毒）',
    complaint: '它打喷嚏好几天了，眼睛还红红的有眼屎。',
    symptoms: ['频繁打喷嚏', '流泪眼屎多', '结膜发红', '食欲下降'],
    findings: {
      eye: '结膜充血，眼睑肿胀',
      temp: '体温 39.8°C',
      mouth: '口腔可见小溃疡',
      stetho: '呼吸略粗',
      blood: '病毒感染指征',
      ear: '正常',
      skin: '正常',
      xray: '正常',
      palpate: '正常'
    },
    keyTools: ['eye', 'temp', 'mouth'],
    correctDiagnosis: 'feline_uri',
    correctTreatment: 'antiviral',
    options: ['feline_uri', 'cold', 'allergy', 'cat_flu'],
    explain: '猫鼻支由疱疹病毒引起，传染性强！需抗病毒+赖氨酸辅助。接种猫三联疫苗可预防。'
  },
  {
    species: 'cat',
    id: 'cat_urinary',
    name: '猫下泌尿道综合症',
    complaint: '它频繁去猫砂盆但尿不出来，今天还在叫…',
    symptoms: ['频繁进出猫砂盆', '排尿困难', '尿中带血', '舔舐下腹'],
    findings: {
      palpate: '膀胱充盈胀大，触碰疼痛',
      xray: '膀胱有结晶/可疑结石',
      blood: '肾指标轻度升高',
      temp: '体温略高',
      stetho: '心率加快',
      mouth: '正常',
      eye: '正常',
      ear: '正常',
      skin: '正常'
    },
    keyTools: ['palpate', 'xray'],
    correctDiagnosis: 'flutd',
    correctTreatment: 'fluid',
    options: ['flutd', 'gastritis', 'worms', 'cold'],
    explain: '猫下泌尿道疾病(FLUTD)是公猫常见急症！需立即导尿+输液。日常多喂湿粮、保持饮水充足！'
  },
  {
    species: 'cat',
    id: 'cat_hairball',
    name: '猫毛球症',
    complaint: '它最近老是干呕，还吐出来一些毛团…',
    symptoms: ['频繁干呕', '呕吐毛团', '便秘', '食欲下降'],
    findings: {
      palpate: '腹部可触及条状物',
      xray: '胃肠内可见毛球阴影',
      mouth: '舌苔正常',
      temp: '体温正常',
      stetho: '正常',
      blood: '基本正常',
      skin: '掉毛较多',
      eye: '正常',
      ear: '正常'
    },
    keyTools: ['palpate', 'xray', 'skin'],
    correctDiagnosis: 'hairball',
    correctTreatment: 'diet',
    options: ['hairball', 'gastritis', 'worms', 'flutd'],
    explain: '长毛猫尤其容易毛球症！日常梳毛+化毛膏+高纤维猫粮可有效预防。'
  },
  {
    species: 'cat',
    id: 'cat_diabetes',
    name: '猫糖尿病',
    complaint: '它最近吃喝特别多，但还是瘦了，尿也变多了。',
    symptoms: ['多饮多尿', '消瘦', '食欲亢进却变瘦', '精神不振'],
    findings: {
      blood: '血糖严重升高（>15 mmol/L）',
      palpate: '体型偏瘦',
      temp: '体温正常',
      mouth: '口腔正常',
      stetho: '心肺正常',
      eye: '正常',
      ear: '正常',
      skin: '皮毛干枯',
      xray: '正常'
    },
    keyTools: ['blood', 'palpate'],
    correctDiagnosis: 'diabetes',
    correctTreatment: 'insulin',
    options: ['diabetes', 'worms', 'flutd', 'cold'],
    explain: '糖尿病在中老年肥胖猫中越来越常见。需终身胰岛素治疗+低碳水饮食。早发现早控制！'
  },
  {
    species: 'cat',
    id: 'cat_earmite',
    name: '猫耳螨',
    complaint: '它一直在挠耳朵，耳朵里有黑色的脏东西。',
    symptoms: ['频繁挠耳', '耳道黑色分泌物', '甩头', '耳朵恶臭'],
    findings: {
      ear: '耳道大量咖啡色蜡样分泌物，显微镜下可见耳螨',
      skin: '耳廓抓伤',
      temp: '正常',
      blood: '正常',
      stetho: '正常',
      mouth: '正常',
      eye: '正常',
      xray: '无需',
      palpate: '正常'
    },
    keyTools: ['ear'],
    correctDiagnosis: 'ear_mite',
    correctTreatment: 'earClean',
    options: ['ear_mite', 'ear_infection', 'fungal', 'allergy'],
    explain: '耳螨极易传染给同伴！需彻底清洁耳道+滴耳液，全屋猫狗都要一起治疗哦~'
  },
  {
    species: 'cat',
    id: 'cat_gastritis',
    name: '猫胃炎',
    complaint: '它今天突然吐了好几次，也不爱吃饭…',
    symptoms: ['呕吐未消化食物', '食欲不振', '精神略差', '偶尔舔嘴唇'],
    findings: {
      palpate: '胃部触诊敏感',
      mouth: '口腔无异味',
      blood: '炎症指标轻度升高',
      temp: '体温正常',
      stetho: '心肺正常',
      eye: '正常',
      ear: '正常',
      skin: '正常',
      xray: '胃部气体增多'
    },
    keyTools: ['palpate', 'blood'],
    correctDiagnosis: 'gastritis',
    correctTreatment: 'diet',
    options: ['gastritis', 'hairball', 'worms', 'parvo'],
    explain: '猫咪胃炎多因吃错东西或换粮过快引起。禁食12小时+少量易消化食物+益生菌通常会好转。'
  }
];
