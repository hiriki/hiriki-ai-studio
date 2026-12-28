/* ==================== COMPLETE 2024 IBA OFFICIAL COCKTAILS CATALOG (96 ADDITIONAL + 6 FLAGSHIP = 102 IBA) ==================== */
(function (global) {
  'use strict';

  // Ingredient acoustic/visual presets: [vessel, style/type, rgb, alpha, viscosity, streamWidth, isSoda]
  const ING_MAP = {
    gin: ['bottle', 'gin', [232, 240, 245], 0.42, 0.25, 6.0, false],
    vodka: ['bottle', 'vodka', [236, 244, 248], 0.38, 0.24, 6.0, false],
    rum: ['bottle', 'rum', [236, 238, 228], 0.44, 0.25, 6.0, false],
    goldRum: ['bottle', 'goldRum', [212, 140, 42], 0.8, 0.28, 5.8, false],
    darkRum: ['bottle', 'darkRum', [112, 42, 16], 0.9, 0.34, 5.8, false],
    bourbon: ['bottle', 'bourbon', [196, 108, 28], 0.82, 0.3, 6.0, false],
    rye: ['bottle', 'rye', [188, 98, 26], 0.84, 0.3, 6.0, false],
    scotch: ['bottle', 'scotch', [206, 134, 38], 0.8, 0.28, 5.8, false],
    irishWhiskey: ['bottle', 'irishWhiskey', [204, 130, 40], 0.78, 0.28, 5.8, false],
    cognac: ['bottle', 'cognac', [176, 86, 20], 0.86, 0.32, 5.8, false],
    tequila: ['bottle', 'tequila', [238, 236, 220], 0.45, 0.25, 6.0, false],
    mezcal: ['bottle', 'mezcal', [232, 236, 226], 0.46, 0.26, 5.8, false],
    pisco: ['bottle', 'pisco', [238, 242, 238], 0.42, 0.25, 5.8, false],
    cachaca: ['bottle', 'cachaca', [236, 242, 224], 0.44, 0.25, 6.0, false],
    grappa: ['bottle', 'grappa', [236, 242, 244], 0.42, 0.26, 5.6, false],
    campari: ['bottle', 'campari', [216, 26, 28], 0.86, 0.35, 5.8, false],
    aperol: ['bottle', 'aperol', [244, 88, 28], 0.84, 0.34, 5.8, false],
    vermouthSweet: ['bottle', 'vermouthSweet', [122, 22, 18], 0.88, 0.4, 5.6, false],
    vermouthDry: ['jigger', 'jigger', [238, 236, 200], 0.48, 0.32, 4.4, false],
    cointreau: ['bottle', 'cointreau', [242, 224, 182], 0.56, 0.38, 5.2, false],
    chartreuse: ['bottle', 'chartreuse', [124, 198, 62], 0.82, 0.42, 5.2, false],
    chartreuseY: ['bottle', 'chartreuseY', [238, 208, 52], 0.82, 0.42, 5.2, false],
    amaro: ['bottle', 'amaro', [116, 42, 18], 0.9, 0.45, 5.2, false],
    fernet: ['bottle', 'fernet', [64, 28, 16], 0.94, 0.48, 4.8, false],
    maraschino: ['jigger', 'jigger', [236, 240, 236], 0.46, 0.42, 4.2, false],
    violette: ['jigger', 'jigger', [136, 98, 204], 0.82, 0.55, 3.6, false],
    cacao: ['bottle', 'cacao', [128, 66, 32], 0.88, 0.56, 4.6, false],
    cacaoWhite: ['jigger', 'jigger', [240, 236, 224], 0.52, 0.52, 4.4, false],
    menthe: ['bottle', 'menthe', [48, 188, 98], 0.84, 0.46, 4.8, false],
    mentheWhite: ['jigger', 'jigger', [224, 244, 234], 0.48, 0.44, 4.6, false],
    coffee: ['bottle', 'coffee', [56, 26, 14], 0.95, 0.5, 5.2, false],
    amaretto: ['bottle', 'amaretto', [174, 82, 26], 0.86, 0.48, 5.2, false],
    apricot: ['bottle', 'apricot', [232, 140, 42], 0.84, 0.48, 5.2, false],
    peach: ['bottle', 'peach', [246, 178, 114], 0.78, 0.56, 5.0, false],
    blackberry: ['jigger', 'jigger', [128, 22, 68], 0.9, 0.62, 4.0, false],
    cassis: ['jigger', 'jigger', [112, 18, 48], 0.92, 0.62, 4.0, false],
    absinthe: ['jigger', 'jigger', [154, 206, 122], 0.72, 0.3, 3.6, false],
    prosecco: ['bottle', 'prosecco', [244, 234, 178], 0.62, 0.18, 6.4, true],
    whiteWine: ['bottle', 'whiteWine', [240, 232, 166], 0.58, 0.24, 6.0, false],
    redWine: ['bottle', 'redWine', [122, 16, 28], 0.92, 0.28, 5.2, false],
    port: ['bottle', 'port', [104, 16, 24], 0.94, 0.44, 5.4, false],
    sherry: ['bottle', 'sherry', [176, 102, 28], 0.84, 0.34, 5.6, false],
    cream: ['bowl', 'cream', [248, 242, 228], 0.94, 0.78, 4.6, false],
    eggwhite: ['bowl', 'eggwhite', [246, 240, 224], 0.68, 0.88, 4.0, false],
    eggyolk: ['bowl', 'eggyolk', [244, 184, 42], 0.94, 0.86, 4.2, false],
    syrup: ['jigger', 'jigger', [238, 212, 148], 0.76, 0.82, 3.4, false],
    honey: ['jigger', 'jigger', [228, 162, 46], 0.86, 0.86, 3.4, false],
    grenadine: ['jigger', 'jigger', [216, 20, 38], 0.92, 0.82, 3.6, false],
    raspberry: ['jigger', 'jigger', [204, 28, 64], 0.9, 0.82, 3.6, false],
    orgeat: ['jigger', 'jigger', [244, 234, 208], 0.86, 0.82, 3.8, false],
    falernum: ['jigger', 'jigger', [232, 222, 188], 0.66, 0.64, 4.0, false],
    lemon: ['citrus', 'lemon', [244, 224, 112], 0.72, 0.28, 4.6, false],
    lime: ['citrus', 'lime', [196, 226, 140], 0.68, 0.28, 4.5, false],
    orangeJuice: ['bottle', 'orangeJuice', [248, 156, 30], 0.9, 0.38, 5.8, false],
    pineappleJuice: ['bottle', 'pineappleJuice', [248, 214, 78], 0.84, 0.38, 5.6, false],
    cranberryJuice: ['bottle', 'cranberryJuice', [212, 28, 52], 0.88, 0.32, 5.6, false],
    grapefruitJuice: ['bottle', 'grapefruitJuice', [244, 134, 122], 0.84, 0.34, 5.6, false],
    tomatoJuice: ['bottle', 'tomatoJuice', [202, 42, 24], 0.95, 0.72, 5.8, false],
    passionFruit: ['bottle', 'passionFruit', [244, 162, 38], 0.88, 0.62, 5.0, false],
    coconut: ['bowl', 'cream', [248, 246, 236], 0.95, 0.84, 4.8, false],
    soda: ['bottle', 'soda', [218, 238, 236], 0.5, 0.18, 6.6, true],
    cola: ['bottle', 'cola', [62, 26, 14], 0.92, 0.2, 6.4, true],
    gingerBeer: ['bottle', 'gingerBeer', [226, 198, 128], 0.74, 0.22, 6.4, true],
    bitters: ['bitters', 'bitters', [112, 24, 14], 0.95, 0.5, 3.0, false],
    sugar: ['sugar', 'bowl', [250, 246, 238], 0.9, 0.5, 3.0, false],
    sugarCube: ['sugarCube', 'cube', [246, 240, 228], 0.95, 0.5, 3.0, false],
    mint: ['mint', 'mint', [74, 162, 82], 0.9, 0.5, 3.0, false],
  };

  const GARNISH_LABELS = {
    orangePeel: ['饰以新鲜橙皮', '橙皮 1 片', '镊子轻喷橙皮精油，翻搭杯沿。'],
    orangeSpiral: ['饰以螺旋橙皮卷', '橙皮卷 1 枚', '将立体螺旋橙皮卷优雅搭落杯沿。'],
    orangeSlice: ['饰以鲜橙片', '橙片 1 片', '镊子将多汁鲜橙片轻卡杯沿。'],
    orangeCherry: ['饰以橙皮与樱桃', '橙皮 + 樱桃', '橙皮翻搭杯沿，深红樱桃轻落冰面。'],
    cherryPick: ['饰以酒渍樱桃签', '马拉斯奇诺樱桃', '镊子将黄铜樱桃酒签斜落杯中。'],
    lemonTwist: ['饰以清新柠檬皮', '柠檬皮 1 片', '轻喷表皮柑橘精油，将柠檬皮搭落杯沿。'],
    lemonBitters: ['饰以柠檬皮与苦精', '柠檬皮 + 苦精', '柠檬皮轻搭杯沿，数滴芳香苦精点缀泡沫。'],
    limeWheel: ['饰以鲜青柠片', '青柠片 1 片', '镊子夹取青柠片稳稳卡入杯沿。'],
    olivePick: ['斜插橄榄酒签', '青橄榄 2 枚', '黄铜酒签斜插杯中，半沉清澈酒面。'],
    mintSprig: ['插入鲜嫩薄荷顶芽', '薄荷枝 1 支', '薄荷茎沉入碎冰，叶片舒展于杯口。'],
    basilSprig: ['饰以鲜罗勒叶', '鲜罗勒顶芽', '轻拍罗勒释放草本辛香，点缀杯口。'],
    coffeeBeans: ['轻放三颗烘焙咖啡豆', '咖啡豆 3 颗', '将三颗咖啡豆以经典三角轻浮于咖啡油脂之上。'],
    pineappleCherry: ['饰以菠萝角与樱桃', '菠萝角 + 樱桃', '热带金黄菠萝角配红樱桃点亮杯口。'],
    celeryStalk: ['插入鲜脆西芹茎', '西芹 1 根', '将带叶鲜脆西芹斜插杯中。'],
    nutmegDust: ['轻撒现磨肉豆蔻粉', '肉豆蔻粉 少许', '温润香料微尘轻覆丝滑奶泡之上。'],
    chiliSlice: ['饰以红辣椒段', '红辣椒 1 片', '点睛红辣椒轻浮杯面，呼应微辣尾韵。'],
    passionHalf: ['浮放半颗百香果', '百香果 半颗', '将金黄百香果半壳轻浮于绵密果香泡沫中央。'],
  };

  const TECHNIQUE_NAMES = {
    shake: '摇和',
    stir: '搅拌',
    build: '杯中直调',
  };

  // Compact declarative table for all 96 remaining 2024 IBA official cocktails
  // Each entry: { id, cat, zh, en, base, tech, glass, ice, garnish, col, a, foam?, fizz?, salt?, muddle?, desc, flv, ing: [[key, label, amount, volFrac, postTop?], ...] }
  const RAW_IBA = [
    // ==================== THE UNFORGETTABLES (30 more + 4 bespoke = 34) ====================
    {
      id: 'alexander', cat: 'unforgettables', zh: '亚历山大', en: 'Alexander', base: '干邑', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'nutmegDust', col: [212, 184, 152], a: 0.92, foam: true,
      desc: '丝绒奶油、可可利口与干邑白兰地温柔相拥，顶层轻拂现磨肉豆蔻暖香。', flv: ['可可奶油', '干邑圆润', '肉豆蔻'],
      ing: [['cognac', '干邑白兰地', '30 ml', 0.25], ['cacao', '棕可可利口酒', '30 ml', 0.25], ['cream', '新鲜淡奶油', '30 ml', 0.25]],
    },
    {
      id: 'americano', cat: 'unforgettables', zh: '美式', en: 'Americano', base: '金巴利', tech: 'build', glass: 'rocks', ice: 'large', garnish: 'orangeSlice', col: [188, 36, 30], a: 0.8, fizz: true,
      desc: '尼格罗尼的前身：金巴利与甜味美思在冰块与苏打气泡间舒展清爽意式餐前苦韵。', flv: ['意式苦甜', '轻盈气泡', '柑橘开胃'],
      ing: [['campari', '金巴利', '30 ml', 0.26], ['vermouthSweet', '甜味美思', '30 ml', 0.26], ['soda', '苏打水', '少量补顶', 0.24]],
    },
    {
      id: 'angel-face', cat: 'unforgettables', zh: '天使之颜', en: 'Angel Face', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [218, 148, 56], a: 0.78,
      desc: '1930年《萨伏伊鸡尾酒书》等比经典：金酒、杏仁白兰地与苹果白兰地馥郁果香交织。', flv: ['金杏果香', '苹果白兰地', '醇烈甘美'],
      ing: [['gin', '金酒', '30 ml', 0.25], ['apricot', '杏子白兰地', '30 ml', 0.25], ['cognac', '卡尔瓦多斯苹果白兰地', '30 ml', 0.25]],
    },
    {
      id: 'aviation', cat: 'unforgettables', zh: '飞行', en: 'Aviation', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [176, 166, 214], a: 0.68,
      desc: '如暮色晴空般的淡紫罗兰色泽，马拉斯奇诺樱桃与紫罗兰花香轻盈掠过柠檬清酸。', flv: ['紫罗兰花香', '淡雅晴空色', '清酸利落'],
      ing: [['gin', '金酒', '45 ml', 0.34], ['maraschino', '马拉斯奇诺利口酒', '15 ml', 0.14], ['lemon', '鲜榨柠檬汁', '15 ml', 0.14], ['violette', '紫罗兰利口酒', '5 ml', 0.08]],
    },
    {
      id: 'between-the-sheets', cat: 'unforgettables', zh: '床笫之间', en: 'Between the Sheets', base: '白朗姆 / 干邑', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [224, 178, 92], a: 0.76,
      desc: '边车的性感变奏：白朗姆与干邑双基酒叠合君度橙香与鲜柠酸度，绵长微醺。', flv: ['双烈酒醇香', '柑橘酸甜', '柔和强劲'],
      ing: [['rum', '白朗姆酒', '30 ml', 0.22], ['cognac', '干邑白兰地', '30 ml', 0.22], ['cointreau', '橙皮利口酒', '30 ml', 0.22], ['lemon', '鲜榨柠檬汁', '20 ml', 0.14]],
    },
    {
      id: 'boulevardier', cat: 'unforgettables', zh: '林荫大道', en: 'Boulevardier', base: '波本威士忌', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'orangePeel', col: [174, 42, 22], a: 0.86,
      desc: '波本版尼格罗尼：用美式威士忌的香草焦糖替代金酒，呈现深邃温暖的秋日苦甜。', flv: ['焦糖橡木', '温润苦甜', '红宝石琥珀'],
      ing: [['bourbon', '波本或黑麦威士忌', '45 ml', 0.3], ['campari', '金巴利', '30 ml', 0.21], ['vermouthSweet', '甜味美思', '30 ml', 0.21]],
    },
    {
      id: 'brandy-crusta', cat: 'unforgettables', zh: '白兰地克鲁斯塔', en: 'Brandy Crusta', base: '白兰地', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangeSpiral', col: [194, 114, 42], a: 0.82, salt: true,
      desc: '1850年代新奥尔良鼻祖酸酒：细腻糖边映衬干邑、柑橘利口与樱桃苦香。', flv: ['糖边柑橘', '古老干邑', '酸甜繁复'],
      ing: [['cognac', '干邑白兰地', '52.5 ml', 0.36], ['maraschino', '马拉斯奇诺利口酒', '7.5 ml', 0.08], ['cointreau', '干柑橘利口酒', '5 ml', 0.07], ['lemon', '鲜榨柠檬汁', '15 ml', 0.12], ['syrup', '糖浆', '5 ml', 0.07], ['bitters', '芳香苦精', '2 滴', 0]],
    },
    {
      id: 'casino', cat: 'unforgettables', zh: '赌场', en: 'Casino', base: '老汤姆金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [230, 224, 182], a: 0.62,
      desc: '微甜老汤姆金酒与樱桃利口、鲜柠汁及橙味苦精摇出轻盈雅致的黄金时代风味。', flv: ['老汤姆微甜', '樱桃果核', '清爽柑橘'],
      ing: [['gin', '老汤姆金酒', '40 ml', 0.36], ['maraschino', '马拉斯奇诺利口酒', '10 ml', 0.12], ['lemon', '鲜榨柠檬汁', '10 ml', 0.12], ['bitters', '橙味苦精', '2 滴', 0]],
    },
    {
      id: 'clover-club', cat: 'unforgettables', zh: '三叶草俱乐部', en: 'Clover Club', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [212, 74, 96], a: 0.82, foam: true,
      desc: '禁酒令前费城绅士俱乐部名作：鲜红树莓与蛋清摇出如天鹅绒般的绯红绵密奶泡。', flv: ['酸甜树莓', '丝绒蛋清泡', '清新草本'],
      ing: [['gin', '金酒', '45 ml', 0.32], ['raspberry', '覆盆子糖浆', '15 ml', 0.14], ['lemon', '鲜榨柠檬汁', '15 ml', 0.14], ['eggwhite', '新鲜蛋清', '15 ml', 0.12]],
    },
    {
      id: 'daiquiri', cat: 'unforgettables', zh: '得其利', en: 'Daiquiri', base: '白朗姆', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [226, 236, 198], a: 0.64,
      desc: '海明威挚爱的极简主义杰作：白朗姆、鲜青柠与糖浆在冰冷摇壶中达成无瑕酸甜平衡。', flv: ['纯粹酸甜', '甘蔗清香', '凛冽爽净'],
      ing: [['rum', '白朗姆酒', '60 ml', 0.42], ['lime', '鲜榨青柠汁', '20 ml', 0.16], ['syrup', '细糖浆', '15 ml', 0.12]],
    },
    {
      id: 'gin-fizz', cat: 'unforgettables', zh: '金菲士', en: 'Gin Fizz', base: '金酒', tech: 'shake', glass: 'highball', ice: 'cubes', garnish: 'lemonTwist', col: [232, 238, 224], a: 0.56, fizz: true, foam: true,
      desc: '充分摇和的金酒酸基底补满冰镇苏打水，绵密云雾状气泡带来纯粹清凉感。', flv: ['柠檬苏打', '爽朗气泡', '清透干爽'],
      ing: [['gin', '金酒', '45 ml', 0.32], ['lemon', '鲜榨柠檬汁', '30 ml', 0.2], ['syrup', '糖浆', '10 ml', 0.1], ['soda', '冰镇苏打水', '补满', 0.28, true]],
    },
    {
      id: 'hanky-panky', cat: 'unforgettables', zh: '汉基潘基', en: 'Hanky Panky', base: '金酒', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [118, 32, 20], a: 0.88,
      desc: '伦敦萨伏伊传奇女调酒师 Ada Coleman 创作，点睛的菲奈特布兰卡赋予神秘薄荷草本苦韵。', flv: ['神秘草本', '甜美苦韵', '厚实丝滑'],
      ing: [['gin', '干金酒', '45 ml', 0.32], ['vermouthSweet', '甜味美思', '45 ml', 0.32], ['fernet', '菲奈特布兰卡', '7.5 ml', 0.08]],
    },
    {
      id: 'john-collins', cat: 'unforgettables', zh: '约翰柯林斯', en: 'John Collins', base: '金酒', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'orangeSlice', col: [232, 236, 206], a: 0.56, fizz: true,
      desc: '高球长饮的永恒范本：冰块、金酒、鲜柠与苏打在直身杯中激发出清爽宜人的长夏气泡。', flv: ['柠檬长饮', '清爽畅饮', '微甜气泡'],
      ing: [['gin', '金酒', '45 ml', 0.26], ['lemon', '鲜榨柠檬汁', '30 ml', 0.18], ['syrup', '糖浆', '15 ml', 0.1], ['soda', '苏打水', '60 ml', 0.3]],
    },
    {
      id: 'last-word', cat: 'unforgettables', zh: '遗言', en: 'Last Word', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [176, 206, 134], a: 0.72,
      desc: '底特律禁酒令时期四等分奇迹：金酒、绿查特、马拉斯奇诺与青柠汁达成惊艳草本酸甜。', flv: ['修道院草本', '四等分平衡', '翡翠浅绿'],
      ing: [['gin', '金酒', '22.5 ml', 0.18], ['chartreuse', '绿查特酒', '22.5 ml', 0.18], ['maraschino', '马拉斯奇诺利口酒', '22.5 ml', 0.18], ['lime', '鲜榨青柠汁', '22.5 ml', 0.18]],
    },
    {
      id: 'manhattan', cat: 'unforgettables', zh: '曼哈顿', en: 'Manhattan', base: '黑麦威士忌', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [148, 36, 22], a: 0.88,
      desc: '「鸡尾酒皇后」的深沉魅力：辛烈黑麦威士忌遇上甜味美思与苦精，如纽约午夜灯火般醇厚。', flv: ['黑麦辛香', '丝滑红宝石', '午夜醇厚'],
      ing: [['rye', '黑麦威士忌', '50 ml', 0.44], ['vermouthSweet', '甜味美思', '20 ml', 0.2], ['bitters', '安格斯图拉苦精', '1 滴', 0]],
    },
    {
      id: 'martinez', cat: 'unforgettables', zh: '马丁内斯', en: 'Martinez', base: '金酒', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [142, 46, 30], a: 0.82,
      desc: '连接曼哈顿与干马天尼的古典桥梁：浓郁金酒与红味美思点缀一抹樱桃甜香与橙苦。', flv: ['古典圆润', '樱桃余韵', '橙皮苦香'],
      ing: [['gin', '伦敦干金酒', '45 ml', 0.32], ['vermouthSweet', '甜味美思', '45 ml', 0.32], ['maraschino', '马拉斯奇诺利口酒', '1 吧勺', 0.06], ['bitters', '橙味苦精', '2 滴', 0]],
    },
    {
      id: 'mary-pickford', cat: 'unforgettables', zh: '玛丽毕克馥', en: 'Mary Pickford', base: '白朗姆', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [232, 134, 128], a: 0.78,
      desc: '以默片时代巨星命名的古巴名作：白朗姆与鲜菠萝汁经红石榴糖浆染上柔和珊瑚绯红。', flv: ['热带菠萝', '绯红石榴', '轻甜优雅'],
      ing: [['rum', '白朗姆酒', '45 ml', 0.3], ['pineappleJuice', '鲜菠萝汁', '45 ml', 0.3], ['maraschino', '马拉斯奇诺利口酒', '7.5 ml', 0.08], ['grenadine', '红石榴糖浆', '5 ml', 0.06]],
    },
    {
      id: 'monkey-gland', cat: 'unforgettables', zh: '猴腺', en: 'Monkey Gland', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [232, 114, 48], a: 0.84,
      desc: '1920年代巴黎 Harry’s Bar 妙想：鲜橙汁与金酒在苦艾酒茴香与石榴甜韵间迸发戏剧火花。', flv: ['鲜橙茴香', '红橘色泽', '复古奇趣'],
      ing: [['gin', '干金酒', '45 ml', 0.32], ['orangeJuice', '鲜榨橙汁', '45 ml', 0.32], ['absinthe', '苦艾酒', '5 ml', 0.06], ['grenadine', '红石榴糖浆', '5 ml', 0.06]],
    },
    {
      id: 'paradise', cat: 'unforgettables', zh: '天堂', en: 'Paradise', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [238, 154, 44], a: 0.82,
      desc: '金酒、杏子白兰地与鲜橙汁的明媚三重奏，如午后阳光般甜润轻快。', flv: ['明媚橙杏', '柔和果甜', '丝滑易饮'],
      ing: [['gin', '金酒', '30 ml', 0.3], ['apricot', '杏子白兰地', '20 ml', 0.22], ['orangeJuice', '鲜榨橙汁', '15 ml', 0.18]],
    },
    {
      id: 'planters-punch', cat: 'unforgettables', zh: '种植园主宾治', en: "Planter's Punch", base: '牙买加朗姆', tech: 'build', glass: 'highball', ice: 'crushed', garnish: 'orangeSlice', col: [176, 86, 28], a: 0.86,
      desc: '加勒比热带宾治的淳朴真味：浓香牙买加朗姆融合鲜青柠与甘蔗汁，覆盖满杯碎冰。', flv: ['牙买加朗姆', '甘蔗清甜', '热带碎冰'],
      ing: [['darkRum', '牙买加朗姆酒', '45 ml', 0.36], ['lime', '鲜榨青柠汁', '15 ml', 0.14], ['syrup', '甘蔗汁 / 蔗糖浆', '30 ml', 0.24]],
    },
    {
      id: 'porto-flip', cat: 'unforgettables', zh: '波特菲利普', en: 'Porto Flip', base: '干邑 / 波特酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'nutmegDust', col: [154, 58, 52], a: 0.92, foam: true,
      desc: '古老的餐后甜点鸡尾酒：红宝石波特酒、白兰地与全蛋黄摇出丝缎般浓郁果酱质地。', flv: ['红宝石波特', '丝滑蛋奶', '暖香肉豆蔻'],
      ing: [['cognac', '白兰地', '15 ml', 0.16], ['port', '红宝石波特酒', '45 ml', 0.42], ['eggyolk', '新鲜蛋黄', '10 ml', 0.14]],
    },
    {
      id: 'ramos-fizz', cat: 'unforgettables', zh: '拉莫斯金菲士', en: 'Ramos Fizz', base: '金酒', tech: 'shake', glass: 'highball', ice: 'cubes', garnish: 'lemonTwist', col: [246, 242, 230], a: 0.9, foam: true, fizz: true,
      desc: '新奥尔良传奇云朵酒：金酒、双柑橘、奶油、蛋清与橙花水极致摇发，浮起蓬松奶油雪冠。', flv: ['橙花奶油云', '绵密奶泡', '清雅双柠'],
      ing: [['gin', '金酒', '45 ml', 0.22], ['lime', '鲜榨青柠汁', '15 ml', 0.08], ['lemon', '鲜榨柠檬汁', '15 ml', 0.08], ['syrup', '糖浆', '30 ml', 0.12], ['cream', '淡奶油', '45 ml', 0.18], ['eggwhite', '蛋清 + 橙花水', '30 ml', 0.12], ['soda', '苏打水', '顶部轻冲', 0.14, true]],
    },
    {
      id: 'remember-the-maine', cat: 'unforgettables', zh: '铭记缅因号', en: 'Remember the Maine', base: '黑麦威士忌', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'cherryPick', col: [132, 28, 22], a: 0.88,
      desc: '2024 年新入选 IBA 难忘经典：黑麦威士忌与甜味美思交织樱桃白兰地果香与苦艾酒深邃尾韵。', flv: ['樱桃黑麦', '茴香苦艾', '深红丝滑'],
      ing: [['rye', '黑麦威士忌', '60 ml', 0.42], ['vermouthSweet', '甜味美思', '22.5 ml', 0.18], ['cassis', '樱桃白兰地', '15 ml', 0.12], ['absinthe', '苦艾酒洗杯', '5 ml', 0.05]],
    },
    {
      id: 'rusty-nail', cat: 'unforgettables', zh: '锈钉', en: 'Rusty Nail', base: '苏格兰威士忌', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'lemonTwist', col: [188, 114, 28], a: 0.84,
      desc: '极致简练的苏格兰深夜二重奏：烟熏泥煤苏威与蜂蜜石楠花味的杜林标在冰上慢融。', flv: ['蜂蜜草本', '烟熏苏威', '琥珀沉稳'],
      ing: [['scotch', '苏格兰威士忌', '45 ml', 0.42], ['honey', '杜林标蜂蜜利口酒', '25 ml', 0.26]],
    },
    {
      id: 'sazerac', cat: 'unforgettables', zh: '萨泽拉克', en: 'Sazerac', base: '干邑', tech: 'stir', glass: 'rocks', ice: 'none', garnish: 'lemonTwist', col: [168, 74, 22], a: 0.86,
      desc: '新奥尔良官方鸡尾酒：苦艾酒润壁的冰镇古典杯，纯饮佩肖氏苦精、方糖与醇厚干邑。', flv: ['苦艾润杯', '佩肖苦精', '净饮深沉'],
      ing: [['absinthe', '苦艾酒润杯', '10 ml', 0.08], ['sugarCube', '方糖', '1 块', 0], ['bitters', '佩肖氏苦精', '2 滴', 0], ['cognac', '干邑白兰地', '50 ml', 0.48]],
    },
    {
      id: 'sidecar', cat: 'unforgettables', zh: '边车', en: 'Sidecar', base: '干邑', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [218, 146, 46], a: 0.8, salt: true,
      desc: '巴黎丽兹酒店不朽酸酒：干邑的熟成木香、橙皮利口甜润与鲜柠檬汁在糖边阔口杯中闪耀。', flv: ['琥珀柑橘', '糖边酸甜', '法式典雅'],
      ing: [['cognac', '干邑白兰地', '50 ml', 0.38], ['cointreau', '君度橙皮利口酒', '20 ml', 0.18], ['lemon', '鲜榨柠檬汁', '20 ml', 0.18]],
    },
    {
      id: 'stinger', cat: 'unforgettables', zh: '毒刺', en: 'Stinger', base: '干邑', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'mintSprig', col: [198, 128, 48], a: 0.78,
      desc: '镀金时代的餐后经典：温暖干邑与清冽白薄荷利口酒在冰镇中碰撞出冰火交融的清凉尾调。', flv: ['冰凉薄荷', '温厚干邑', '餐后解腻'],
      ing: [['cognac', '干邑白兰地', '50 ml', 0.46], ['mentheWhite', '白薄荷利口酒', '20 ml', 0.22]],
    },
    {
      id: 'tuxedo', cat: 'unforgettables', zh: '燕尾服', en: 'Tuxedo', base: '老汤姆金酒', tech: 'stir', glass: 'martini', ice: 'cubes', garnish: 'cherryPick', col: [226, 232, 214], a: 0.5,
      desc: '1880年代纽约晚礼服俱乐部的华丽马天尼变体：老汤姆金酒、干味美思、樱桃与一缕苦艾酒。', flv: ['干爽雅致', '苦艾微辛', '晚宴经典'],
      ing: [['gin', '老汤姆金酒', '30 ml', 0.32], ['vermouthDry', '干味美思', '30 ml', 0.32], ['maraschino', '马拉斯奇诺', '2.5 ml', 0.05], ['absinthe', '苦艾酒', '1.25 ml', 0.04], ['bitters', '橙味苦精', '3 滴', 0]],
    },
    {
      id: 'vieux-carre', cat: 'unforgettables', zh: '老广场', en: 'Vieux Carré', base: '黑麦 / 干邑', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'orangeCherry', col: [138, 42, 20], a: 0.88,
      desc: '1938年新奥尔良法国区旋转木马酒吧名作：黑麦、干邑、味美思与廊酒层层叠叠，馥郁深沉。', flv: ['双烈酒繁复', '廊酒香料', '法式厚重'],
      ing: [['rye', '黑麦威士忌', '30 ml', 0.22], ['cognac', '干邑白兰地', '30 ml', 0.22], ['vermouthSweet', '甜味美思', '30 ml', 0.22], ['honey', 'DOM 廊酒', '5 ml', 0.06], ['bitters', '佩肖氏苦精', '2 滴', 0]],
    },
    {
      id: 'white-lady', cat: 'unforgettables', zh: '白色佳人', en: 'White Lady', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [236, 238, 224], a: 0.64,
      desc: 'Harry MacElhone 在伦敦与巴黎打磨的纯白酸酒：金酒、君度与柠檬汁干净利落如丝绸白裙。', flv: ['清冽柑橘', '干爽微甜', '纯净洁白'],
      ing: [['gin', '金酒', '40 ml', 0.34], ['cointreau', '橙皮利口酒', '30 ml', 0.24], ['lemon', '鲜榨柠檬汁', '20 ml', 0.16]],
    },

    // ==================== CONTEMPORARY CLASSICS (32 more + 2 bespoke = 34) ====================
    {
      id: 'bellini', cat: 'contemporary', zh: '贝利尼', en: 'Bellini', base: '普罗塞克', tech: 'build', glass: 'flute', ice: 'none', garnish: 'orangeSlice', col: [244, 186, 146], a: 0.78, fizz: true,
      desc: '威尼斯哈利酒吧的浪漫粉桃晨光：柔滑白桃果泥遇上冰镇普罗塞克起泡酒，细腻气泡升腾。', flv: ['鲜嫩白桃', '细腻气泡', '意式轻甜'],
      ing: [['peach', '新鲜白桃果泥', '50 ml', 0.28], ['prosecco', '冰镇普罗塞克起泡酒', '100 ml', 0.52]],
    },
    {
      id: 'black-russian', cat: 'contemporary', zh: '黑俄罗斯', en: 'Black Russian', base: '伏特加', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'coffeeBeans', col: [54, 24, 14], a: 0.94,
      desc: '1949年布鲁塞尔诞生的冷战暗夜经典：纯粹伏特加与深焙咖啡利口酒在冰上醇黑顺滑。', flv: ['深焙咖啡', '浓烈顺滑', '暗夜微甜'],
      ing: [['vodka', '伏特加', '50 ml', 0.44], ['coffee', '咖啡利口酒', '20 ml', 0.22]],
    },
    {
      id: 'bloody-mary', cat: 'contemporary', zh: '血腥玛丽', en: 'Bloody Mary', base: '伏特加', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'celeryStalk', col: [188, 38, 22], a: 0.94,
      desc: '早午餐餐桌的咸鲜唤醒神器：伏特加、浓郁番茄汁、鲜柠与辣酱香料调出饱满咸辣层次。', flv: ['鲜浓番茄', '咸香微辣', '早午餐经典'],
      ing: [['vodka', '伏特加', '45 ml', 0.24], ['tomatoJuice', '番茄汁', '90 ml', 0.44], ['lemon', '鲜榨柠檬汁', '15 ml', 0.1], ['bitters', '辣酱与伍斯特酱', '2 滴', 0]],
    },
    {
      id: 'caipirinha', cat: 'contemporary', zh: '凯匹林纳', en: 'Caipirinha', base: '卡沙萨', tech: 'build', glass: 'rocks', ice: 'crushed', garnish: 'limeWheel', col: [216, 232, 182], a: 0.62, muddle: true,
      desc: '巴西国酒的热情脉动：捣压鲜青柠与细砂糖释放酸甜，注入甘蔗烈酒卡沙萨与满杯碎冰。', flv: ['鲜捣青柠', '甘蔗烈酒', '热带奔放'],
      ing: [['sugar', '细砂糖', '4 茶匙', 0], ['lime', '鲜挤青柠汁', '20 ml', 0.18], ['cachaca', '卡沙萨甘蔗酒', '60 ml', 0.48]],
    },
    {
      id: 'cardinale', cat: 'contemporary', zh: '红衣主教', en: 'Cardinale', base: '金酒', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [204, 48, 42], a: 0.72,
      desc: '1950年罗马诞生的干爽版尼格罗尼：以干味美思替代甜味美思，酒色亮红而收口更为利落。', flv: ['干爽苦甜', '轻盈宝石红', '罗马优雅'],
      ing: [['gin', '干金酒', '40 ml', 0.36], ['vermouthDry', '干味美思', '20 ml', 0.2], ['campari', '金巴利', '10 ml', 0.12]],
    },
    {
      id: 'champagne-cocktail', cat: 'contemporary', zh: '香槟鸡尾酒', en: 'Champagne Cocktail', base: '香槟', tech: 'build', glass: 'flute', ice: 'none', garnish: 'orangeCherry', col: [238, 206, 128], a: 0.66, fizz: true,
      desc: '19世纪最优雅的庆典杯：浸满苦精的方糖在杯底不断释放细密金色香槟珠链，佐以一抹干邑暖香。', flv: ['金色气泡', '苦精方糖', '庆典华贵'],
      ing: [['sugarCube', '方糖', '1 块', 0], ['bitters', '安格斯图拉苦精', '2 滴', 0], ['cognac', '干邑白兰地', '10 ml', 0.1], ['prosecco', '冰镇香槟', '90 ml', 0.68]],
    },
    {
      id: 'corpse-reviver-2', cat: 'contemporary', zh: '僵尸复活 2 号', en: 'Corpse Reviver #2', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [228, 226, 178], a: 0.62,
      desc: '萨伏伊经典醒酒四等分：金酒、君度、丽叶白与鲜柠汁佐以一滴苦艾酒，酸爽清透提神。', flv: ['四等分酸爽', '一缕苦艾', '清爽醒神'],
      ing: [['gin', '金酒', '30 ml', 0.19], ['cointreau', '君度橙酒', '30 ml', 0.19], ['vermouthDry', '丽叶白开胃酒', '30 ml', 0.19], ['lemon', '鲜榨柠檬汁', '30 ml', 0.18], ['absinthe', '苦艾酒', '1 滴', 0.03]],
    },
    {
      id: 'cosmopolitan', cat: 'contemporary', zh: '大都会', en: 'Cosmopolitan', base: '伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'lemonTwist', col: [218, 62, 86], a: 0.72,
      desc: '曼哈顿摩登夜色的粉红象征：柑橘伏特加、君度、鲜青柠与蔓越莓摇出通透迷人的玫红光泽。', flv: ['酸甜蔓越莓', '柑橘利口', '摩登玫红'],
      ing: [['vodka', '柑橘伏特加', '40 ml', 0.3], ['cointreau', '君度橙酒', '15 ml', 0.14], ['lime', '鲜榨青柠汁', '15 ml', 0.14], ['cranberryJuice', '蔓越莓汁', '30 ml', 0.2]],
    },
    {
      id: 'cuba-libre', cat: 'contemporary', zh: '自由古巴', en: 'Cuba Libre', base: '白朗姆', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'limeWheel', col: [74, 32, 18], a: 0.9, fizz: true,
      desc: '哈瓦那街头的永恒畅饮：冰镇可乐、白朗姆与一挤鲜青柠汁激发出焦糖气泡与清爽果酸。', flv: ['焦糖可乐', '鲜挤青柠', '畅爽气泡'],
      ing: [['rum', '白朗姆酒', '50 ml', 0.28], ['lime', '鲜榨青柠汁', '10 ml', 0.08], ['cola', '冰镇可乐', '120 ml', 0.46]],
    },
    {
      id: 'french-75', cat: 'contemporary', zh: '法式 75', en: 'French 75', base: '金酒 / 香槟', tech: 'shake', glass: 'flute', ice: 'cubes', garnish: 'lemonTwist', col: [242, 232, 168], a: 0.62, fizz: true,
      desc: '一战巴黎诞生的名作：金酒柠檬酸基底顶入冰凉香槟，优雅纤细的气泡下暗藏明快劲道。', flv: ['香槟起泡', '金酒柠香', '轻盈微醺'],
      ing: [['gin', '金酒', '30 ml', 0.24], ['lemon', '鲜榨柠檬汁', '15 ml', 0.14], ['syrup', '糖浆', '15 ml', 0.12], ['prosecco', '冰镇香槟', '60 ml', 0.32, true]],
    },
    {
      id: 'french-connection', cat: 'contemporary', zh: '法国贩毒网', en: 'French Connection', base: '干邑', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'orangePeel', col: [176, 84, 24], a: 0.88,
      desc: '以1971年奥斯卡名片命名的极简餐后酒：干邑与意大利杏仁利口酒等比慢搅，坚果焦糖馥郁。', flv: ['暖香杏仁', '醇厚干邑', '餐后甘醇'],
      ing: [['cognac', '干邑白兰地', '35 ml', 0.34], ['amaretto', '杏仁利口酒', '35 ml', 0.34]],
    },
    {
      id: 'garibaldi', cat: 'contemporary', zh: '加里波第', en: 'Garibaldi', base: '金巴利', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'orangeSlice', col: [236, 98, 28], a: 0.88, foam: true,
      desc: '致敬意大利统一英雄的南北融合：北方米兰金巴利与南方西西里蓬松鲜榨橙汁如日出般热烈。', flv: ['蓬松鲜橙', '苦甜开胃', '热情日落'],
      ing: [['campari', '金巴利', '45 ml', 0.26], ['orangeJuice', '鲜榨蓬松橙汁', '120 ml', 0.54]],
    },
    {
      id: 'grasshopper', cat: 'contemporary', zh: '绿色蚱蜢', en: 'Grasshopper', base: '薄荷利口酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'mintSprig', col: [134, 218, 162], a: 0.9, foam: true,
      desc: '新奥尔良风靡百年的薄荷巧克力冰淇淋风味：绿薄荷、白可可与淡奶油摇出清甜薄荷绿。', flv: ['薄荷巧克力', '丝滑奶油', '清甜甜点'],
      ing: [['cacaoWhite', '白可可利口酒', '20 ml', 0.24], ['menthe', '绿薄荷利口酒', '20 ml', 0.24], ['cream', '新鲜淡奶油', '20 ml', 0.24]],
    },
    {
      id: 'hemingway-special', cat: 'contemporary', zh: '海明威特调', en: 'Hemingway Special', base: '白朗姆', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [238, 186, 172], a: 0.72,
      desc: '哈瓦那小佛罗里达酒吧为海明威定制的无糖双份得其利：葡萄柚微苦与马拉斯奇诺果香清爽凛冽。', flv: ['鲜柚清苦', '无糖凛冽', '樱桃余韵'],
      ing: [['rum', '白朗姆酒', '60 ml', 0.34], ['grapefruitJuice', '鲜葡萄柚汁', '40 ml', 0.22], ['maraschino', '马拉斯奇诺利口酒', '15 ml', 0.1], ['lime', '鲜榨青柠汁', '15 ml', 0.1]],
    },
    {
      id: 'horses-neck', cat: 'contemporary', zh: '马颈', en: "Horse's Neck", base: '干邑', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'orangeSpiral', col: [204, 134, 48], a: 0.78, fizz: true,
      desc: '整条螺旋柑橘皮垂挂杯沿如骏马修长脖颈，干邑与姜汁汽水气泡爽朗带一丝苦精辛香。', flv: ['姜汁气泡', '干邑暖香', '螺旋果皮'],
      ing: [['cognac', '干邑白兰地', '40 ml', 0.28], ['gingerBeer', '姜汁汽水', '120 ml', 0.54], ['bitters', '安格斯图拉苦精', '1 滴', 0]],
    },
    {
      id: 'irish-coffee', cat: 'contemporary', zh: '爱尔兰咖啡', en: 'Irish Coffee', base: '爱尔兰威士忌', tech: 'build', glass: 'irish', ice: 'none', garnish: 'nutmegDust', col: [54, 28, 16], a: 0.94, foam: true,
      desc: '冷雨夜的温暖抚慰：醇香热黑咖啡与爱尔兰威士忌化开糖浆，顶层轻浮微打发冰凉鲜奶油。', flv: ['温热咖啡', '冷奶油冠', '威士忌暖意'],
      ing: [['irishWhiskey', '爱尔兰威士忌', '50 ml', 0.26], ['syrup', '红糖浆', '15 ml', 0.08], ['coffee', '热黑咖啡', '120 ml', 0.42], ['cream', '微打发鲜奶油漂浮', '50 ml', 0.1]],
    },
    {
      id: 'kir', cat: 'contemporary', zh: '基尔', en: 'Kir', base: '干白葡萄酒', tech: 'build', glass: 'flute', ice: 'none', garnish: 'lemonTwist', col: [188, 54, 72], a: 0.72,
      desc: '勃艮第经典餐前酒：一丝丝黑加仑利口酒在冰镇干白葡萄酒中晕开柔和红莓果香。', flv: ['黑加仑莓果', '干白轻盈', '法式餐前'],
      ing: [['cassis', '黑加仑利口酒', '10 ml', 0.12], ['whiteWine', '冰镇干白葡萄酒', '90 ml', 0.64]],
    },
    {
      id: 'lemon-drop', cat: 'contemporary', zh: '柠檬糖马天尼', en: 'Lemon Drop', base: '伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'lemonTwist', col: [242, 232, 148], a: 0.68, salt: true,
      desc: '旧金山1970年代诞生的糖边酸甜经典：柑橘伏特加、君度与鲜柠檬汁恰似一颗微醺柠檬糖。', flv: ['鲜明柠酸', '细腻糖边', '干净甜爽'],
      ing: [['vodka', '柑橘伏特加', '30 ml', 0.3], ['cointreau', '橙皮利口酒', '20 ml', 0.22], ['lemon', '鲜榨柠檬汁', '15 ml', 0.18]],
    },
    {
      id: 'long-island-iced-tea', cat: 'contemporary', zh: '长岛冰茶', en: 'Long Island Iced Tea', base: '五大基酒', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'lemonTwist', col: [122, 58, 22], a: 0.86, fizz: true,
      desc: '形似冰红茶却暗藏五种烈酒的派对传奇：柑橘酸甜与可乐气泡巧妙包裹强劲酒体。', flv: ['五烈酒合奏', '酷似冰红茶', '畅快强劲'],
      ing: [['vodka', '伏特加 + 龙舌兰', '30 ml', 0.18], ['rum', '白朗姆 + 金酒', '30 ml', 0.18], ['cointreau', '君度橙酒', '15 ml', 0.1], ['lemon', '鲜榨柠檬汁', '30 ml', 0.14], ['syrup', '糖浆', '20 ml', 0.1], ['cola', '可乐补顶', '少量', 0.16]],
    },
    {
      id: 'mai-tai', cat: 'contemporary', zh: '迈泰', en: 'Mai Tai', base: '陈年朗姆', tech: 'shake', glass: 'rocks', ice: 'crushed', garnish: 'mintSprig', col: [206, 126, 42], a: 0.86,
      desc: '1944年 Trader Vic 打造的提基之王：双产区陈年朗姆、杏仁糖浆与柑橘利口在碎冰间绽放。', flv: ['杏仁坚果', '陈年双朗姆', '提基之王'],
      ing: [['goldRum', '牙买加陈年朗姆', '30 ml', 0.22], ['darkRum', '马提尼克朗姆', '30 ml', 0.22], ['cointreau', '橙皮干邑利口', '15 ml', 0.1], ['orgeat', '杏仁糖浆', '15 ml', 0.1], ['lime', '鲜榨青柠汁', '30 ml', 0.16]],
    },
    {
      id: 'mimosa', cat: 'contemporary', zh: '含羞草', en: 'Mimosa', base: '普罗塞克', tech: 'build', glass: 'flute', ice: 'none', garnish: 'orangePeel', col: [246, 178, 56], a: 0.82, fizz: true,
      desc: '巴黎丽兹酒店的阳光早午餐伴侣：等比鲜榨甜橙汁与冰镇香槟起泡，明快轻柔。', flv: ['阳光甜橙', '细腻香槟泡', '轻盈优雅'],
      ing: [['orangeJuice', '冰镇鲜橙汁', '75 ml', 0.38], ['prosecco', '普罗塞克起泡酒', '75 ml', 0.4]],
    },
    {
      id: 'mint-julep', cat: 'contemporary', zh: '薄荷朱利普', en: 'Mint Julep', base: '波本威士忌', tech: 'build', glass: 'mule', ice: 'crushed', garnish: 'mintSprig', col: [188, 114, 42], a: 0.8, muddle: true,
      desc: '肯塔基赛马会的百年冰霜杯：轻压鲜薄荷与糖浆，在金属朱利普杯中堆满碎冰并注入醇厚波本。', flv: ['冰霜薄荷', '波本香草', '金属杯冰爽'],
      ing: [['mint', '新鲜薄荷叶', '4 枝', 0], ['syrup', '糖浆 + 清水', '15 ml', 0.14], ['bourbon', '波本威士忌', '60 ml', 0.56]],
    },
    {
      id: 'moscow-mule', cat: 'contemporary', zh: '莫斯科骡子', en: 'Moscow Mule', base: '伏特加', tech: 'build', glass: 'mule', ice: 'cubes', garnish: 'limeWheel', col: [224, 206, 152], a: 0.72, fizz: true,
      desc: '冰冷手工铜杯里的辛辣气泡冲击：伏特加、鲜青柠与劲爽姜汁啤酒激起沁心凉意。', flv: ['辛辣姜啤', '冰凉铜杯', '清爽青柠'],
      ing: [['vodka', '伏特加', '45 ml', 0.28], ['lime', '鲜榨青柠汁', '10 ml', 0.08], ['gingerBeer', '辛辣姜汁啤酒', '120 ml', 0.46]],
    },
    {
      id: 'pina-colada', cat: 'contemporary', zh: '椰林飘香', en: 'Piña Colada', base: '白朗姆', tech: 'shake', glass: 'hurricane', ice: 'crushed', garnish: 'pineappleCherry', col: [246, 236, 198], a: 0.92, foam: true,
      desc: '波多黎各国饮：醇厚椰浆、鲜甜菠萝汁与白朗姆摇出如海岛暖风般丝滑浓香的乳白冰饮。', flv: ['浓香椰奶', '热带菠萝', '海岛丝滑'],
      ing: [['rum', '白朗姆酒', '50 ml', 0.26], ['coconut', '浓郁椰浆', '30 ml', 0.2], ['pineappleJuice', '鲜菠萝汁', '50 ml', 0.3]],
    },
    {
      id: 'pisco-sour', cat: 'contemporary', zh: '皮斯科酸', en: 'Pisco Sour', base: '皮斯科', tech: 'shake', glass: 'rocks', ice: 'none', garnish: 'lemonBitters', col: [236, 232, 186], a: 0.78, foam: true,
      desc: '安第斯山脉的葡萄烈酒杰作：芳香皮斯科、鲜柠、糖浆与蛋清摇出洁白奶泡，点缀三滴安格斯图拉苦精。', flv: ['芳香葡萄烈酒', '绵密奶泡', '苦精点睛'],
      ing: [['pisco', '秘鲁皮斯科', '60 ml', 0.36], ['lemon', '鲜榨柠檬汁', '30 ml', 0.18], ['syrup', '糖浆', '20 ml', 0.12], ['eggwhite', '新鲜蛋清', '15 ml', 0.1]],
    },
    {
      id: 'rabo-de-galo', cat: 'contemporary', zh: '公鸡尾', en: 'Rabo de Galo', base: '卡沙萨', tech: 'stir', glass: 'rocks', ice: 'large', garnish: 'orangePeel', col: [144, 46, 24], a: 0.86,
      desc: '2024 年入选的圣保罗街头传奇：甘蔗酒卡沙萨与甜味美思、洋蓟苦酒 Cynar 交融出草本焦糖韵味。', flv: ['洋蓟草本', '甘蔗烈酒', '巴西微苦'],
      ing: [['cachaca', '卡沙萨', '60 ml', 0.38], ['vermouthSweet', '甜味美思', '20 ml', 0.16], ['amaro', '洋蓟苦酒 Cynar', '15 ml', 0.12], ['bitters', '安格斯图拉苦精', '2 滴', 0]],
    },
    {
      id: 'sea-breeze', cat: 'contemporary', zh: '海风', en: 'Sea Breeze', base: '伏特加', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'limeWheel', col: [218, 66, 78], a: 0.82,
      desc: '干净清爽的红宝石果饮长饮：伏特加托起蔓越莓酸甜与葡萄柚清爽微苦，如夏夜海风拂面。', flv: ['蔓越莓果酸', '鲜柚微苦', '清透解暑'],
      ing: [['vodka', '伏特加', '40 ml', 0.24], ['cranberryJuice', '蔓越莓汁', '120 ml', 0.44], ['grapefruitJuice', '葡萄柚汁', '30 ml', 0.16]],
    },
    {
      id: 'sex-on-the-beach', cat: 'contemporary', zh: '性感海滩', en: 'Sex on the Beach', base: '伏特加', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'orangeSlice', col: [232, 92, 54], a: 0.84,
      desc: '1980年代佛罗里达海滩风靡之作：蜜桃利口、甜橙汁与蔓越莓在杯中交融出绚烂晚霞色。', flv: ['水蜜桃香', '甜橙蔓越莓', '晚霞渐变'],
      ing: [['vodka', '伏特加', '40 ml', 0.24], ['peach', '水蜜桃利口酒', '20 ml', 0.14], ['orangeJuice', '鲜橙汁', '40 ml', 0.24], ['cranberryJuice', '蔓越莓汁', '40 ml', 0.22]],
    },
    {
      id: 'singapore-sling', cat: 'contemporary', zh: '新加坡司令', en: 'Singapore Sling', base: '金酒', tech: 'shake', glass: 'hurricane', ice: 'cubes', garnish: 'pineappleCherry', col: [204, 62, 68], a: 0.84, foam: true,
      desc: '莱佛士酒店百年南洋名伶：金酒、樱桃白兰地、廊酒、菠萝汁与石榴糖浆奏出繁复热带交响。', flv: ['南洋果香', '樱桃廊酒', '热带繁复'],
      ing: [['gin', '金酒', '30 ml', 0.16], ['cassis', '樱桃利口酒', '15 ml', 0.1], ['cointreau', '君度 + 廊酒', '15 ml', 0.1], ['pineappleJuice', '鲜菠萝汁', '120 ml', 0.34], ['lime', '鲜青柠汁', '15 ml', 0.08], ['grenadine', '红石榴糖浆', '10 ml', 0.06]],
    },
    {
      id: 'tequila-sunrise', cat: 'contemporary', zh: '龙舌兰日出', en: 'Tequila Sunrise', base: '龙舌兰', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'orangeSlice', col: [242, 134, 34], a: 0.88, noAutoMix: true,
      desc: '滚石乐队巡演挚爱的日出美学：橙汁与龙舌兰之上沉入一抹红石榴糖浆，宛若黎明破晓渐变。', flv: ['红橙日出分层', '甜橙果香', '龙舌兰清烈'],
      ing: [['grenadine', '红石榴糖浆沉底', '15 ml', 0.14], ['tequila', '龙舌兰', '45 ml', 0.26], ['orangeJuice', '冰镇鲜橙汁', '90 ml', 0.44]],
    },
    {
      id: 'vesper', cat: 'contemporary', zh: '维斯珀', en: 'Vesper', base: '金酒 / 伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'lemonTwist', col: [232, 238, 228], a: 0.46,
      desc: '007《皇家赌场》邦德亲定配方：“摇和，不要搅拌”——金酒、伏特加与丽叶白冷冽如冰刀。', flv: ['邦德经典', '双白烈酒', '冷冽干爽'],
      ing: [['gin', '干金酒', '45 ml', 0.42], ['vodka', '伏特加', '15 ml', 0.16], ['vermouthDry', '丽叶白', '7.5 ml', 0.08]],
    },
    {
      id: 'zombie', cat: 'contemporary', zh: '僵尸', en: 'Zombie', base: '三重朗姆', tech: 'shake', glass: 'hurricane', ice: 'crushed', garnish: 'mintSprig', col: [186, 78, 32], a: 0.88,
      desc: '1934年 Donn Beach 传奇限购两杯的强效提基：三重风味朗姆融合法勒南香料、鲜柚与肉桂。', flv: ['三重朗姆', '热带香料', '浓郁强劲'],
      ing: [['darkRum', '牙买加黑朗姆', '45 ml', 0.24], ['goldRum', '波多黎各金朗姆', '45 ml', 0.22], ['falernum', '法勒南 + 柚汁香料', '30 ml', 0.16], ['lime', '鲜青柠汁', '20 ml', 0.12], ['grenadine', '石榴糖浆 + 苦精', '10 ml', 0.08]],
    },

    // ==================== NEW ERA DRINKS (ALL 34!) ====================
    {
      id: 'bees-knees', cat: 'newEra', zh: '蜂膝', en: "Bee's Knees", base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [238, 198, 78], a: 0.78,
      desc: '禁酒令时期以温润蜂蜜包裹烈酒的蜂蜜酸酒：金酒杜松子邂逅花香蜂蜜与双柑橘鲜酸。', flv: ['温润花蜜', '双柑橘清酸', '柔和金黄'],
      ing: [['gin', '干金酒', '52.5 ml', 0.34], ['honey', '蜂蜜糖浆', '15 ml', 0.14], ['lemon', '鲜榨柠檬汁', '22.5 ml', 0.15], ['orangeJuice', '鲜榨橙汁', '22.5 ml', 0.14]],
    },
    {
      id: 'bramble', cat: 'newEra', zh: '黑莓荆棘', en: 'Bramble', base: '金酒', tech: 'shake', glass: 'rocks', ice: 'crushed', garnish: 'lemonTwist', col: [164, 54, 96], a: 0.82,
      desc: '伦敦鸡尾酒教父 Dick Bradsell 代表作：清冽金酒柠檬基底铺满碎冰，缓缓淋入深紫黑莓利口酒。', flv: ['黑莓果酱', '碎冰酸爽', '英伦摩登'],
      ing: [['gin', '干金酒', '50 ml', 0.34], ['lemon', '鲜榨柠檬汁', '25 ml', 0.18], ['syrup', '糖浆', '12.5 ml', 0.1], ['blackberry', '黑莓利口酒淋顶', '15 ml', 0.14, true]],
    },
    {
      id: 'canchanchara', cat: 'newEra', zh: '坎钱查拉', en: 'Canchanchara', base: '古巴甘蔗酒', tech: 'stir', glass: 'rocks', ice: 'cubes', garnish: 'limeWheel', col: [214, 174, 86], a: 0.72,
      desc: '比莫吉托更古老的古巴起义军饮品：古巴原浆甘蔗酒、温润蜂蜜与鲜青柠在粗陶或古典杯中相融。', flv: ['古巴甘蔗原浆', '野生蜂蜜', '鲜柠淳朴'],
      ing: [['rum', '古巴甘蔗烈酒', '60 ml', 0.38], ['honey', '蜂蜜糖浆', '15 ml', 0.12], ['lime', '鲜榨青柠汁', '15 ml', 0.12], ['soda', '冰水轻释', '50 ml', 0.16]],
    },
    {
      id: 'chartreuse-swizzle', cat: 'newEra', zh: '查特酒旋风', en: 'Chartreuse Swizzle', base: '绿查特酒', tech: 'stir', glass: 'highball', ice: 'crushed', garnish: 'mintSprig', col: [154, 196, 86], a: 0.82,
      desc: '旧金山现代热带神作：以高酒精度绿查特为主角，撞上鲜菠萝、青柠与法勒南丁香辛香。', flv: ['绿查特草本', '菠萝酸甜', '翡翠碎冰'],
      ing: [['chartreuse', '绿查特酒', '45 ml', 0.32], ['pineappleJuice', '鲜菠萝汁', '30 ml', 0.22], ['lime', '鲜榨青柠汁', '22.5 ml', 0.16], ['falernum', '法勒南香料酒', '15 ml', 0.12]],
    },
    {
      id: 'dark-n-stormy', cat: 'newEra', zh: '黑暗风暴', en: "Dark 'n' Stormy", base: '黑朗姆', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'limeWheel', col: [142, 84, 34], a: 0.86, fizz: true, noAutoMix: true,
      desc: '百慕大海上的暴风雨云层：辛辣姜汁啤酒之上缓缓漂浮深邃百慕大黑朗姆，黑白层次戏剧分明。', flv: ['姜啤风暴', '黑朗姆浮层', '海洋辛香'],
      ing: [['gingerBeer', '辛辣姜汁啤酒', '100 ml', 0.5], ['darkRum', '百慕大黑朗姆浮层', '60 ml', 0.32]],
    },
    {
      id: 'dons-special-daiquiri', cat: 'newEra', zh: '唐氏特调得其利', en: "Don's Special Daiquiri", base: '牙买加金朗姆', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [232, 168, 52], a: 0.82,
      desc: '提基大师 Donn Beach 2024 新晋 IBA 之作：双产区朗姆交织热情百香果与蜂蜜清甜。', flv: ['热带百香果', '双朗姆果韵', '蜂蜜圆润'],
      ing: [['goldRum', '牙买加金朗姆', '30 ml', 0.24], ['rum', '古巴白朗姆', '15 ml', 0.14], ['passionFruit', '百香果糖浆', '15 ml', 0.14], ['lime', '鲜青柠汁', '15 ml', 0.12], ['honey', '蜂蜜糖浆', '15 ml', 0.12]],
    },
    {
      id: 'espresso-martini', cat: 'newEra', zh: '浓缩咖啡马天尼', en: 'Espresso Martini', base: '伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'coffeeBeans', col: [58, 28, 16], a: 0.94, foam: true,
      desc: '伦敦传奇名作「唤醒我，再迷醉我」：新鲜浓缩咖啡与伏特加用力摇出绵密焦糖油脂奶泡，浮三颗咖啡豆。', flv: ['现萃浓缩', '丝绒咖啡油脂', '微甜提神'],
      ing: [['vodka', '伏特加', '50 ml', 0.3], ['coffee', '咖啡利口酒', '30 ml', 0.18], ['syrup', '糖浆', '10 ml', 0.08], ['coffee', '新鲜意式浓缩咖啡', '30 ml', 0.18]],
    },
    {
      id: 'fernandito', cat: 'newEra', zh: '费尔南迪托', en: 'Fernandito', base: '菲奈特布兰卡', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'limeWheel', col: [56, 24, 14], a: 0.94, fizz: true,
      desc: '阿根廷国民夜宵长饮：浓烈草本苦药酒菲奈特布兰卡遇上冰镇可乐，苦甘交替令人欲罢不能。', flv: ['草本药苦', '可乐焦糖泡', '阿根廷风情'],
      ing: [['fernet', '菲奈特布兰卡', '50 ml', 0.3], ['cola', '冰镇可乐补满', '120 ml', 0.52]],
    },
    {
      id: 'french-martini', cat: 'newEra', zh: '法式马天尼', en: 'French Martini', base: '伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'lemonTwist', col: [194, 52, 92], a: 0.82, foam: true,
      desc: '1980年代纽约酒吧宠儿：黑树莓香博利口酒与鲜菠萝汁摇出轻盈细密的粉红热带果沫。', flv: ['黑树莓果香', '绵密菠萝泡', '柔美迷人'],
      ing: [['vodka', '伏特加', '45 ml', 0.36], ['blackberry', '香博覆盆子利口酒', '15 ml', 0.16], ['pineappleJuice', '鲜菠萝汁', '15 ml', 0.18]],
    },
    {
      id: 'gin-basil-smash', cat: 'newEra', zh: '金酒罗勒碎', en: 'Gin Basil Smash', base: '金酒', tech: 'shake', glass: 'rocks', ice: 'large', garnish: 'basilSprig', col: [104, 178, 72], a: 0.84, muddle: true,
      desc: '汉堡 Le Lion 酒吧2008年诞生的翠绿新经典：满把鲜甜罗勒捣碎摇和，满杯盎然草本鲜香。', flv: ['鲜翠罗勒', '明快柠酸', '盎然绿意'],
      ing: [['mint', '大量新鲜甜罗勒叶', '12 片', 0], ['gin', '干金酒', '60 ml', 0.38], ['lemon', '鲜榨柠檬汁', '22.5 ml', 0.16], ['syrup', '糖浆', '22.5 ml', 0.16]],
    },
    {
      id: 'grand-margarita', cat: 'newEra', zh: '皇家玛格丽特', en: 'Grand Margarita', base: '龙舌兰', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [218, 178, 86], a: 0.78, salt: true,
      desc: '以干邑基底柑曼怡橙酒升级的奢华玛格丽特：在经典盐边酸爽中融入温厚干邑焦橙余韵。', flv: ['柑曼怡干邑', '龙舌兰盐边', '金橙醇厚'],
      ing: [['tequila', '100% 蓝龙舌兰', '45 ml', 0.34], ['cognac', '柑曼怡橙皮干邑', '30 ml', 0.24], ['lime', '鲜榨青柠汁', '15 ml', 0.14]],
    },
    {
      id: 'iba-tiki', cat: 'newEra', zh: 'IBA 提基', en: 'IBA Tiki', base: '双古巴朗姆', tech: 'shake', glass: 'hurricane', ice: 'crushed', garnish: 'pineappleCherry', col: [228, 152, 46], a: 0.88,
      desc: 'IBA 官方热带提基代表作：白朗姆与烟熏桶陈朗姆叠合杏仁、百香果与鲜菠萝汁，层层热带风情。', flv: ['热带百香菠萝', '烟熏陈朗姆', '坚果醇甜'],
      ing: [['rum', '古巴白朗姆', '30 ml', 0.16], ['goldRum', '烟熏桶陈朗姆', '30 ml', 0.16], ['amaretto', '杏仁与樱桃利口', '25 ml', 0.14], ['passionFruit', '百香果果泥', '30 ml', 0.14], ['pineappleJuice', '鲜菠萝汁', '90 ml', 0.22], ['lime', '鲜青柠汁', '30 ml', 0.08]],
    },
    {
      id: 'illegal', cat: 'newEra', zh: '非法交易', en: 'Illegal', base: '梅斯卡尔', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [226, 224, 198], a: 0.74, foam: true,
      desc: '烟熏梅斯卡尔与高酒精度牙买加白朗姆大胆联手，法勒南香料与蛋清将其柔化得妙不可言。', flv: ['烟熏龙舌兰', '丁香法勒南', '丝滑蛋白泡'],
      ing: [['mezcal', '梅斯卡尔', '30 ml', 0.24], ['rum', '牙买加高酒精度白朗姆', '15 ml', 0.14], ['falernum', '法勒南 + 马拉斯奇诺', '20 ml', 0.14], ['lime', '鲜青柠汁', '22.5 ml', 0.14], ['syrup', '糖浆 + 蛋清', '15 ml', 0.1]],
    },
    {
      id: 'jungle-bird', cat: 'newEra', zh: '丛林鸟', en: 'Jungle Bird', base: '黑糖朗姆', tech: 'shake', glass: 'rocks', ice: 'large', garnish: 'pineappleCherry', col: [188, 52, 34], a: 0.88, foam: true,
      desc: '1978年吉隆坡希尔顿诞生的苦甜热带奇葩：黑朗姆与菠萝的甘甜被金巴利一刀切出惊艳苦韵。', flv: ['热带菠萝', '金巴利苦韵', '黑糖朗姆'],
      ing: [['darkRum', '黑糖朗姆酒', '45 ml', 0.28], ['campari', '金巴利', '22.5 ml', 0.16], ['pineappleJuice', '鲜菠萝汁', '45 ml', 0.24], ['lime', '鲜青柠汁', '15 ml', 0.1], ['syrup', '德梅拉拉糖浆', '15 ml', 0.08]],
    },
    {
      id: 'missionarys-downfall', cat: 'newEra', zh: '传教士的陨落', en: "Missionary's Downfall", base: '白朗姆', tech: 'shake', glass: 'hurricane', ice: 'crushed', garnish: 'mintSprig', col: [184, 212, 128], a: 0.84, muddle: true,
      desc: '清新果绿的热带提基名作：白朗姆、蜜桃白兰地、蜂蜜、鲜菠萝与大量薄荷叶带来沁心冰爽。', flv: ['薄荷蜜桃', '冰凉热带果', '清新柔和'],
      ing: [['mint', '大量鲜薄荷叶', '10 片', 0], ['rum', '白朗姆酒', '30 ml', 0.2], ['peach', '蜜桃白兰地', '15 ml', 0.12], ['honey', '蜂蜜糖浆', '30 ml', 0.16], ['pineappleJuice', '鲜菠萝汁', '45 ml', 0.24], ['lime', '鲜青柠汁', '15 ml', 0.1]],
    },
    {
      id: 'naked-and-famous', cat: 'newEra', zh: '赤裸与成名', en: 'Naked and Famous', base: '梅斯卡尔', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'limeWheel', col: [236, 124, 52], a: 0.8,
      desc: '纽约 Death & Co 四等分新经典：烟熏梅斯卡尔、黄查特、阿佩罗与青柠汁碰撞出橘红烟熏果酸。', flv: ['烟熏橘红', '黄查特草本', '四等分惊艳'],
      ing: [['mezcal', '梅斯卡尔', '22.5 ml', 0.19], ['chartreuseY', '黄查特酒', '22.5 ml', 0.19], ['aperol', '阿佩罗开胃酒', '22.5 ml', 0.19], ['lime', '鲜榨青柠汁', '22.5 ml', 0.18]],
    },
    {
      id: 'new-york-sour', cat: 'newEra', zh: '纽约酸', en: 'New York Sour', base: '黑麦 / 波本', tech: 'shake', glass: 'rocks', ice: 'large', garnish: 'orangeCherry', col: [204, 126, 48], a: 0.86, foam: true,
      desc: '威士忌酸的华丽进阶：在丝绒柠檬波本酸酒之上，缓缓沿吧勺背漂浮一层深红干红葡萄酒。', flv: ['红酒单宁浮层', '威士忌酸甜', '丝滑分层'],
      ing: [['rye', '黑麦或波本威士忌', '60 ml', 0.32], ['syrup', '糖浆', '22.5 ml', 0.12], ['lemon', '鲜榨柠檬汁', '30 ml', 0.16], ['eggwhite', '蛋清', '15 ml', 0.08], ['redWine', '干红葡萄酒漂浮', '15 ml', 0.14, true]],
    },
    {
      id: 'old-cuban', cat: 'newEra', zh: '老古巴', en: 'Old Cuban', base: '陈年朗姆 / 香槟', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'mintSprig', col: [212, 162, 82], a: 0.74, muddle: true, fizz: true,
      desc: 'Audrey Saunders 2001年创作的奢华香槟莫吉托：陈年朗姆、薄荷、青柠与苦精顶入干型香槟。', flv: ['香槟莫吉托', '陈年朗姆', '精致薄荷泡'],
      ing: [['mint', '鲜薄荷叶', '6 片', 0], ['goldRum', '陈年朗姆酒', '45 ml', 0.28], ['lime', '鲜青柠汁', '22.5 ml', 0.14], ['syrup', '糖浆', '30 ml', 0.14], ['bitters', '安格斯图拉苦精', '2 滴', 0], ['prosecco', '干型香槟补顶', '60 ml', 0.22, true]],
    },
    {
      id: 'paloma', cat: 'newEra', zh: '帕洛玛', en: 'Paloma', base: '龙舌兰', tech: 'build', glass: 'highball', ice: 'cubes', garnish: 'limeWheel', col: [242, 148, 138], a: 0.76, fizz: true, salt: true,
      desc: '墨西哥本土比玛格丽特更受欢迎的国民长饮：盐边高球杯盛入龙舌兰、青柠与粉红西柚苏打。', flv: ['粉红西柚泡', '清爽盐边', '墨西哥阳光'],
      ing: [['tequila', '100% 蓝龙舌兰', '50 ml', 0.28], ['lime', '鲜榨青柠汁', '5 ml', 0.06], ['grapefruitJuice', '粉红西柚苏打水', '100 ml', 0.5]],
    },
    {
      id: 'paper-plane', cat: 'newEra', zh: '纸飞机', en: 'Paper Plane', base: '波本威士忌', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [224, 108, 42], a: 0.84,
      desc: 'Sam Ross 2007年打造的现代四等分巅峰：波本、阿佩罗、诺尼诺苦酒与鲜柠檬酸苦平衡无瑕。', flv: ['苦橘酸甜', '现代四等分', '焦橙丝滑'],
      ing: [['bourbon', '波本威士忌', '30 ml', 0.19], ['amaro', '诺尼诺阿马罗苦酒', '30 ml', 0.19], ['aperol', '阿佩罗', '30 ml', 0.19], ['lemon', '鲜榨柠檬汁', '30 ml', 0.18]],
    },
    {
      id: 'penicillin', cat: 'newEra', zh: '盘尼西林', en: 'Penicillin', base: '苏格兰威士忌', tech: 'shake', glass: 'rocks', ice: 'king', garnish: 'lemonTwist', col: [218, 162, 54], a: 0.82,
      desc: '当代最伟大的威士忌鸡尾酒之一：调和苏威、鲜姜蜂蜜与柠檬摇和，顶层漂浮艾雷岛重泥煤烟熏。', flv: ['泥煤烟熏浮香', '生姜蜂蜜', '治愈暖意'],
      ing: [['scotch', '调和苏格兰威士忌', '60 ml', 0.36], ['lemon', '鲜榨柠檬汁', '22.5 ml', 0.16], ['honey', '姜汁蜂蜜糖浆', '22.5 ml', 0.16], ['scotch', '艾雷岛泥煤单麦漂浮', '7.5 ml', 0.08, true]],
    },
    {
      id: 'pisco-punch', cat: 'newEra', zh: '皮斯科宾治', en: 'Pisco Punch', base: '皮斯科', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'pineappleCherry', col: [236, 212, 118], a: 0.72,
      desc: '19世纪旧金山淘金热时期的神秘果香宾治：皮斯科、鲜菠萝、干白葡萄酒与丁香香料交织。', flv: ['热带金菠萝', '干白葡萄香', '丁香微辛'],
      ing: [['pisco', '皮斯科', '60 ml', 0.32], ['pineappleJuice', '鲜菠萝汁', '22.5 ml', 0.14], ['syrup', '丁香糖浆', '15 ml', 0.1], ['lemon', '鲜榨柠檬汁', '15 ml', 0.1], ['whiteWine', '干白葡萄酒', '30 ml', 0.14]],
    },
    {
      id: 'porn-star-martini', cat: 'newEra', zh: '百香果马天尼', en: 'Porn Star Martini', base: '香草伏特加', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'passionHalf', col: [242, 166, 38], a: 0.88, foam: true,
      desc: '伦敦风靡全球的现代明星酒：香草伏特加、百香果利口与鲜百香果泥摇出金黄果沫，浮半颗百香果。', flv: ['浓郁百香果', '香草丝绒泡', '热带奔放'],
      ing: [['vodka', '香草伏特加', '50 ml', 0.28], ['passionFruit', '百香果利口 + 果泥', '70 ml', 0.34], ['syrup', '香草糖浆', '10 ml', 0.08], ['lime', '鲜青柠汁', '15 ml', 0.1]],
    },
    {
      id: 'russian-spring-punch', cat: 'newEra', zh: '俄罗斯春意宾治', en: 'Russian Spring Punch', base: '伏特加', tech: 'shake', glass: 'highball', ice: 'cubes', garnish: 'lemonTwist', col: [176, 46, 76], a: 0.8, fizz: true,
      desc: 'Dick Bradsell 1980年代为派对创作的莓果起泡宾治：伏特加、黑加仑与鲜柠补满干型起泡酒。', flv: ['黑加仑起泡', '春日莓果', '清爽微甜'],
      ing: [['vodka', '伏特加', '25 ml', 0.22], ['lemon', '鲜榨柠檬汁', '25 ml', 0.2], ['cassis', '黑加仑利口酒', '15 ml', 0.14], ['syrup', '糖浆', '10 ml', 0.08], ['prosecco', '起泡酒补顶', '补满', 0.24, true]],
    },
    {
      id: 'sherry-cobbler', cat: 'newEra', zh: '雪莉鞋匠', en: 'Sherry Cobbler', base: '雪莉酒', tech: 'stir', glass: 'highball', ice: 'crushed', garnish: 'orangeSlice', col: [188, 114, 42], a: 0.82,
      desc: '19世纪风靡美洲的低度坚果果香长饮：双款干型雪莉酒与柑橘细糖在碎冰中冰镇生津。', flv: ['坚果雪莉', '低度易饮', '柑橘碎冰'],
      ing: [['sherry', '阿蒙蒂亚多雪莉酒', '45 ml', 0.34], ['sherry', '帕洛科塔多雪莉酒', '45 ml', 0.34], ['sugar', '细砂糖', '1 茶匙', 0]],
    },
    {
      id: 'south-side', cat: 'newEra', zh: '南岸', en: 'South Side', base: '金酒', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'mintSprig', col: [194, 224, 178], a: 0.7, muddle: true,
      desc: '芝加哥禁酒令时期的优雅薄荷金酒酸：恰似用金酒演绎的无气泡直饮版莫吉托，清冽翠绿。', flv: ['清新薄荷', '金酒柠酸', '清透净饮'],
      ing: [['mint', '鲜薄荷叶', '6 片', 0], ['gin', '伦敦干金酒', '60 ml', 0.4], ['lemon', '鲜榨柠檬汁', '30 ml', 0.2], ['syrup', '糖浆', '15 ml', 0.12]],
    },
    {
      id: 'spicy-fifty', cat: 'newEra', zh: '辣味五十', en: 'Spicy Fifty', base: '香草伏特加', tech: 'shake', glass: 'martini', ice: 'cubes', garnish: 'chiliSlice', col: [238, 226, 152], a: 0.68,
      desc: '伦敦 Fifty St. James 俱乐部招牌：接骨木花、蜂蜜与香草伏特加柔滑入口，尾韵泛起红辣椒惊喜热辣。', flv: ['接骨木花香', '微辣红椒', '香草蜂蜜'],
      ing: [['vodka', '香草伏特加', '50 ml', 0.38], ['syrup', '接骨木花糖浆', '15 ml', 0.14], ['lime', '鲜榨青柠汁', '15 ml', 0.14], ['honey', '蜂蜜糖浆', '10 ml', 0.1]],
    },
    {
      id: 'spritz', cat: 'newEra', zh: '阿佩罗橙光', en: 'Spritz', base: '普罗塞克', tech: 'build', glass: 'hurricane', ice: 'cubes', garnish: 'orangeSlice', col: [244, 108, 34], a: 0.82, fizz: true,
      desc: '威尼斯黄昏露台的橘红象征：普罗塞克起泡酒、明亮阿佩罗苦橙酒与一溅苏打水轻盈开胃。', flv: ['威尼斯橘红', '气泡微苦', '阳光开胃'],
      ing: [['prosecco', '普罗塞克起泡酒', '90 ml', 0.44], ['aperol', '阿佩罗开胃酒', '60 ml', 0.3], ['soda', '苏打水轻溅', '少量', 0.12]],
    },
    {
      id: 'suffering-bastard', cat: 'newEra', zh: '受难混蛋', en: 'Suffering Bastard', base: '干邑 / 金酒', tech: 'shake', glass: 'highball', ice: 'cubes', garnish: 'mintSprig', col: [198, 146, 62], a: 0.78, fizz: true,
      desc: '1942年开罗牧羊人酒店诞生的传奇解宿醉酒：干邑与金酒双基底佐以鲜青柠、苦精与辛辣姜啤。', flv: ['双烈酒姜啤', '苦精辛香', '开罗传奇'],
      ing: [['cognac', '干邑白兰地', '30 ml', 0.22], ['gin', '金酒', '30 ml', 0.22], ['lime', '鲜榨青柠汁', '15 ml', 0.12], ['bitters', '安格斯图拉苦精', '2 滴', 0], ['gingerBeer', '姜汁啤酒补顶', '补满', 0.28, true]],
    },
    {
      id: 'three-dots-and-a-dash', cat: 'newEra', zh: '三点一划', en: 'Three Dots and a Dash', base: '农业朗姆', tech: 'shake', glass: 'hurricane', ice: 'crushed', garnish: 'pineappleCherry', col: [196, 114, 38], a: 0.86,
      desc: '以二战摩尔斯电码「V（胜利）」命名的提基瑰宝：马提尼克农业朗姆、多香果与蜂蜜柑橘馥郁奔放。', flv: ['胜利摩尔斯码', '多香果香料', '陈酿农业朗姆'],
      ing: [['goldRum', '马提尼克农业朗姆', '45 ml', 0.28], ['darkRum', '陈年调和朗姆', '15 ml', 0.12], ['falernum', '法勒南 + 多香果利口', '15 ml', 0.12], ['honey', '蜂蜜糖浆', '15 ml', 0.1], ['lime', '鲜青柠汁', '15 ml', 0.1], ['orangeJuice', '鲜橙汁 + 苦精', '15 ml', 0.1]],
    },
    {
      id: 'tipperary', cat: 'newEra', zh: '蒂珀雷里', en: 'Tipperary', base: '爱尔兰威士忌', tech: 'stir', glass: 'coupe', ice: 'cubes', garnish: 'orangePeel', col: [148, 66, 26], a: 0.86,
      desc: '致敬爱尔兰民谣的曼哈顿变奏：顺滑爱尔兰威士忌、甜味美思与一抹绿查特草本幽香交相辉映。', flv: ['爱尔兰顺滑', '绿查特草本', '醇美苦甜'],
      ing: [['irishWhiskey', '爱尔兰威士忌', '50 ml', 0.38], ['vermouthSweet', '甜味美思', '25 ml', 0.2], ['chartreuse', '绿查特酒', '15 ml', 0.12], ['bitters', '安格斯图拉苦精', '2 滴', 0]],
    },
    {
      id: 'tommys-margarita', cat: 'newEra', zh: '汤米玛格丽特', en: "Tommy's Margarita", base: '龙舌兰', tech: 'shake', glass: 'rocks', ice: 'large', garnish: 'limeWheel', col: [218, 226, 168], a: 0.72,
      desc: '旧金山 Tommy’s 墨西哥餐厅革命性改良：用天然龙舌兰蜜取代橙酒，极致凸显 100% 蓝龙舌兰本味。', flv: ['天然龙舌兰蜜', '纯粹蓝龙舌兰', '明快青柠'],
      ing: [['tequila', '100% 蓝龙舌兰', '60 ml', 0.38], ['lime', '鲜榨青柠汁', '30 ml', 0.2], ['honey', '龙舌兰蜜糖浆', '30 ml', 0.18]],
    },
    {
      id: 'trinidad-sour', cat: 'newEra', zh: '特立尼达酸', en: 'Trinidad Sour', base: '安格斯图拉苦精', tech: 'shake', glass: 'coupe', ice: 'cubes', garnish: 'lemonTwist', col: [132, 34, 24], a: 0.92,
      desc: '颠覆想象的现代杰作：把平日只滴两滴的安格斯图拉苦精豪迈倒足 45ml 做基酒，被杏仁糖浆点化出暖辣丝滑奇香。', flv: ['苦精作基酒', '杏仁肉桂暖香', '大胆惊艳'],
      ing: [['amaro', '安格斯图拉苦精', '45 ml', 0.34], ['orgeat', '杏仁糖浆', '30 ml', 0.22], ['lemon', '鲜榨柠檬汁', '22.5 ml', 0.16], ['rye', '黑麦威士忌', '15 ml', 0.1]],
    },
    {
      id: 'vento', cat: 'newEra', zh: '威尼托微风', en: 'Ve.n.to', base: '白格拉巴', tech: 'shake', glass: 'rocks', ice: 'large', garnish: 'lemonTwist', col: [238, 224, 152], a: 0.76, foam: true,
      desc: '意大利北部威尼托风土颂歌：柔顺白格拉巴酒携手洋甘菊蜂蜜与鲜柠，蛋清摇出如微风般轻盈花香泡沫。', flv: ['意式格拉巴', '洋甘菊花蜜', '柔滑轻盈'],
      ing: [['grappa', '白格拉巴酒', '45 ml', 0.34], ['lemon', '鲜榨柠檬汁', '22.5 ml', 0.16], ['honey', '洋甘菊蜂蜜糖浆', '30 ml', 0.18], ['eggwhite', '新鲜蛋清', '10 ml', 0.08]],
    },
  ];

  // Compile each compact IBA spec into the exact step-by-step schema consumed by app.js!
  function compileIbaDrink(raw) {
    const isUpGlass = raw.glass === 'coupe' || raw.glass === 'martini' || raw.glass === 'flute';
    const isShake = raw.tech === 'shake';
    const isStirAndStrain = raw.tech === 'stir' && (isUpGlass || raw.ice === 'none');
    const mixingVessel = isShake ? 'shaker' : isStirAndStrain ? 'mixing' : raw.glass;

    const mainIngs = raw.ing.filter((x) => !x[4]);
    const postTopIngs = raw.ing.filter((x) => !!x[4]);
    const steps = [];
    const specs = [];

    const makeIngStep = (entry, idx) => {
      const [key, label, amount, vol] = entry;
      const preset = ING_MAP[key] || ING_MAP.gin;
      const [vessel, style, color, alpha, viscosity, streamWidth, isSoda] = preset;
      specs.push({ name: label, amount });

      if (vessel === 'mint') {
        return {
          id: `ing_${idx}`,
          type: 'mint',
          activeTool: 'tweezers',
          title: `投入${label}`,
          desc: `新鲜叶片飘落杯底，准备释放清雅草本香气。`,
          amount,
        };
      }
      if (vessel === 'sugar') {
        return {
          id: `ing_${idx}`,
          type: 'sugar',
          vessel: 'bowl',
          activeTool: 'spoon',
          title: `倒入${label}`,
          desc: `细砂糖颗粒顺着小碗边缘落入杯底。`,
          amount,
        };
      }
      if (vessel === 'sugarCube') {
        return {
          id: `ing_${idx}`,
          type: 'sugarCube',
          activeTool: 'tweezers',
          title: `放入${label}`,
          desc: `将方糖轻置杯底中央。`,
          amount,
        };
      }
      if (vessel === 'bitters') {
        return {
          id: `ing_${idx}`,
          type: 'bitters',
          vessel: 'bitters',
          activeTool: 'jigger',
          title: `滴入${label}`,
          desc: `轻甩苦精瓶嘴，滴入浓缩草本芳香。`,
          amount,
          drops: 2,
          color,
        };
      }
      if (vessel === 'citrus') {
        return {
          id: `ing_${idx}`,
          type: 'pour',
          vessel: 'citrus',
          citrusType: style,
          activeTool: 'jigger',
          title: `挤入${label}`,
          desc: `鲜切柑橘切面挤压出汁，为酒体注入明亮果酸。`,
          amount,
          volume: vol,
          color,
          alpha,
          viscosity,
          streamWidth,
        };
      }
      if (vessel === 'bowl') {
        return {
          id: `ing_${idx}`,
          type: 'pour',
          vessel: 'bowl',
          bowlContent: style === 'eggwhite' ? 'eggwhite' : 'sugar',
          activeTool: 'spoon',
          title: `沿碗沿倒入${label}`,
          desc: `柔滑的${label}顺着碗沿缓缓滑入。`,
          amount,
          volume: vol,
          color,
          alpha,
          viscosity,
          streamWidth,
        };
      }
      if (vessel === 'jigger') {
        return {
          id: `ing_${idx}`,
          type: 'pour',
          vessel: 'jigger',
          activeTool: 'jigger',
          title: `量酒器注入${label}`,
          desc: `黄铜量酒器精准量取并缓缓注入${label}。`,
          amount,
          volume: vol,
          color,
          alpha,
          viscosity,
          streamWidth,
        };
      }
      return {
        id: `ing_${idx}`,
        type: 'pour',
        vessel: 'bottle',
        bottleStyle: style,
        activeTool: 'jigger',
        isSoda: !!isSoda,
        title: `倒入${label}`,
        desc: isSoda ? `沿杯壁注入冰镇${label}，激起细腻灵动气泡。` : `倾倒${label}，构建经典 IBA 配方层次。`,
        amount,
        volume: vol,
        color,
        alpha,
        viscosity,
        streamWidth,
      };
    };

    // 1. Add primary ingredients (if muddle is true, insert muddle right after mint/sugar/citrus!)
    let muddleInserted = false;
    mainIngs.forEach((entry, idx) => {
      steps.push(makeIngStep(entry, idx));
      if (raw.muddle && !muddleInserted && (entry[0] === 'mint' || entry[0] === 'lime' || entry[0] === 'sugar')) {
        const nextEntry = mainIngs[idx + 1];
        if (!nextEntry || (nextEntry[0] !== 'lime' && nextEntry[0] !== 'sugar' && nextEntry[0] !== 'mint')) {
          muddleInserted = true;
          steps.push({
            id: 'muddle',
            type: 'muddle',
            activeTool: 'muddler',
            title: '捣棒轻压出香',
            desc: '轻按轻转唤醒鲜叶精油或促融细糖，切忌过度碾碎。',
            amount: '轻捣 3 次',
          });
        }
      }
    });

    // 2. Ice + Shake / Stir / Strain choreography
    if (isShake) {
      steps.push({
        id: 'ice',
        type: 'ice',
        iceStyle: 'cubes',
        activeTool: 'shaker',
        title: '摇壶加满冰块',
        desc: '晶莹方冰落入摇壶，准备急速降温并充分充气融合。',
        amount: '5 块',
      });
      steps.push({
        id: 'shake',
        type: 'shake',
        activeTool: 'shaker',
        hasFoam: !!raw.foam,
        title: '有力摇和至起霜',
        desc: '上下拖动摇酒壶或长按按钮，剧烈摇和至酒液冰凉丝滑。',
        amount: '约 12 秒',
        targetShakes: 9,
      });
      const serveIce = !isUpGlass && raw.ice && raw.ice !== 'none' ? raw.ice : null;
      steps.push({
        id: 'strain',
        type: 'strain',
        activeTool: 'strainer',
        hasFoam: !!raw.foam,
        serveIceStyle: serveIce,
        title: '滤冰注入冰杯',
        desc: '冰镇成品杯滑入吧台，扣紧滤冰器缓缓滤出醇净酒液。',
        amount: serveIce ? '带冰滤入' : '净饮冰镇',
        targetFill: postTopIngs.length > 0 ? 0.56 : 0.68,
      });
      postTopIngs.forEach((entry, idx) => {
        steps.push(makeIngStep(entry, 50 + idx));
      });
    } else if (isStirAndStrain) {
      steps.push({
        id: 'ice',
        type: 'ice',
        iceStyle: 'cubes',
        activeTool: 'tweezers',
        title: '调酒杯加入冰块',
        desc: '放入晶莹方冰，准备通过静谧搅拌保持清澈酒体。',
        amount: '4 块',
      });
      steps.push({
        id: 'stir',
        type: 'stir',
        activeTool: 'spoon',
        title: '吧勺贴壁搅拌',
        desc: '在杯上画圈拖动或长按，轻柔搅拌至冰凉顺滑。',
        amount: '约 18 秒',
        targetRotations: 4.0,
      });
      steps.push({
        id: 'strain',
        type: 'strain',
        activeTool: 'strainer',
        title: '滤冰注入成品杯',
        desc: '冰镇成品杯滑入吧台，滤冰器扣紧调酒杯唇口优雅倾倒。',
        amount: '净饮冰镇',
        targetFill: 0.66,
      });
    } else {
      // Build or Stir directly in serving glass!
      if (raw.ice && raw.ice !== 'none') {
        // Place ice before last sparkling top-up if build+fizz, otherwise after ingredients!
        const iceStep = {
          id: 'ice',
          type: 'ice',
          iceStyle: raw.ice,
          activeTool: raw.ice === 'crushed' ? 'spoon' : 'tweezers',
          title: raw.ice === 'crushed' ? '填满晶莹碎冰' : '加入晶莹冰块',
          desc: raw.ice === 'crushed' ? '碎冰层层堆叠，锁住冰凉清爽口感。' : '通透冰块滑入杯中，迅速锁冷。',
          amount: raw.ice === 'crushed' ? '满杯碎冰' : raw.ice === 'king' ? '老冰 1 块' : '3–4 块',
        };
        if (raw.tech === 'build' && steps.length >= 2 && steps[steps.length - 1].isSoda) {
          steps.splice(steps.length - 1, 0, iceStep);
        } else {
          steps.push(iceStep);
        }
      }
      if (!raw.noAutoMix && raw.ice !== 'none') {
        steps.push({
          id: 'stir',
          type: 'stir',
          activeTool: 'spoon',
          title: raw.tech === 'build' ? '吧勺轻提搅匀' : '吧勺贴壁搅拌',
          desc: raw.tech === 'build' ? '吧勺轻柔提搅融合酒液，保留鲜活层次与气泡。' : '画圈拖动或长按，搅拌至冰凉圆润融合。',
          amount: raw.tech === 'build' ? '轻搅 3 圈' : '约 18 秒',
          targetRotations: raw.tech === 'build' ? 3.0 : 4.0,
        });
      }
    }

    // 3. Final 2-layer tweezers garnish step
    const gInfo = GARNISH_LABELS[raw.garnish] || GARNISH_LABELS.lemonTwist;
    specs.push({ name: '装饰', amount: gInfo[1] });
    steps.push({
      id: 'garnish',
      type: 'garnish',
      garnishType: raw.garnish,
      activeTool: 'tweezers',
      title: gInfo[0],
      desc: gInfo[2],
      amount: gInfo[1],
    });

    return {
      id: raw.id,
      category: raw.cat,
      nameZh: raw.zh,
      nameEn: raw.en,
      baseSpirit: raw.base,
      technique: TECHNIQUE_NAMES[raw.tech] || '摇和',
      techniqueKey: raw.tech,
      flavors: raw.flv,
      glassType: raw.glass,
      mixingVessel,
      hasSaltRim: !!raw.salt,
      hasFoam: !!raw.foam,
      iceStyle: raw.ice === 'none' ? null : raw.ice,
      garnishType: raw.garnish,
      finalColor: raw.col,
      finalAlpha: raw.a,
      cardFill: raw.glass === 'highball' || raw.glass === 'flute' ? 0.78 : 0.66,
      cardBubbles: !!raw.fizz,
      description: raw.desc,
      specs,
      steps,
    };
  }

  global.MixIbaCatalog = {
    compileAll: () => RAW_IBA.map(compileIbaDrink),
  };
})(window);
