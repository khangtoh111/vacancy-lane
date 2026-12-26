'use strict';
/* ============================================================
   SIM — rules only, no drawing. 1 month = 5 days. Runs headless
   for QA (see qa/sim-test.js).
   ============================================================ */
const MDAYS = 5, DAYMIN = 1440, QTR = 3;
const BT = {
  house: { n: 'บ้านเดี่ยวมีสวน', sz: 'S', cat: 'rent', cost: 26000, units: 1, base: 4200, lv: 1, up: 200, z: 'r', d: '1 หลัง มีสวนหน้าบ้าน' },
  shophouse: { n: 'ตึกแถวนักศึกษา', sz: 'S', cat: 'rent', cost: 48000, units: 3, base: 2700, lv: 1, up: 500, z: 'rc', d: '3 ชั้น ชั้นละห้อง คนเช่าเร็ว' },
  rowhouse: { n: 'ทาวน์โฮมลูกกวาด', sz: 'S', cat: 'rent', cost: 40000, units: 2, base: 3700, lv: 2, up: 400, z: 'r', d: 'ชั้นบน-ชั้นล่าง 2 ยูนิต' },
  apartment: { n: 'อพาร์ตเมนต์', sz: 'S', cat: 'rent', cost: 95000, units: 4, base: 3900, lv: 3, up: 1000, z: 'r', d: '4 ห้อง ระเบียงทุกชั้น' },
  condo: { n: 'คอนโดวิวเมือง', sz: 'S', cat: 'rent', cost: 220000, units: 6, base: 7200, lv: 5, up: 2600, z: 'rc', d: '6 ห้องวิวเมือง ผู้เช่ากระเป๋าหนัก' },
  hotel: { n: 'โรงแรมแกรนด์ละมุน', sz: 'L', cat: 'rent', cost: 260000, units: 4, base: 1900, lv: 5, up: 4200, z: 'c', d: 'ล็อบบี้ + 3 ชั้น คิดเงินรายคืน' },
  cafe: { n: 'คาเฟ่มุมละมุน', sz: 'S', cat: 'shop', cost: 30000, inc: 900, lv: 1, up: 500, fx: { happy: 3 }, z: 'rc', d: 'รายได้ทุกวัน เพิ่มความสุข' },
  florist: { n: 'ร้านดอกไม้', sz: 'S', cat: 'shop', cost: 28000, inc: 800, lv: 1, up: 400, fx: { happy: 2 }, z: 'rc', d: 'รายได้ทุกวัน' },
  bakery: { n: 'เบเกอรี่หอมเตา', sz: 'S', cat: 'shop', cost: 34000, inc: 1000, lv: 2, up: 500, fx: { happy: 3 }, z: 'rc', d: 'รายได้ทุกวัน เพิ่มความสุข' },
  mart: { n: 'มินิมาร์ต 24 ชม.', sz: 'S', cat: 'shop', cost: 38000, inc: 1150, lv: 2, up: 700, z: 'rc', d: 'รายได้ดี เปิดทั้งคืน' },
  market: { n: 'ตลาดนัดเย็น', sz: 'L', cat: 'shop', cost: 70000, inc: 2100, lv: 3, up: 900, fx: { happy: 4, tour: 1 }, z: 'c', d: 'เดินเล่นได้ ดึงนักท่องเที่ยว' },
  cinema: { n: 'โรงหนังม่านม่วง', sz: 'S', cat: 'shop', cost: 90000, inc: 2600, lv: 4, up: 1500, fx: { happy: 4, tour: 1 }, z: 'c', d: 'รายได้สูงช่วงค่ำ' },
  school: { n: 'โรงเรียน', sz: 'L', cat: 'civic', cost: 85000, lv: 2, up: 2200, fx: { happy: 4, edu: 1 }, z: 'rg', d: 'ค่าเช่าทั้งเมือง +6%' },
  police: { n: 'สถานีตำรวจ', sz: 'S', cat: 'civic', cost: 55000, lv: 2, up: 1500, fx: { happy: 2, safe: 1 }, z: 'g', d: 'ลดขโมย 80%' },
  fire: { n: 'สถานีดับเพลิง', sz: 'S', cat: 'civic', cost: 60000, lv: 3, up: 1500, fx: { fire: 1 }, z: 'g', d: 'ลดไฟไหม้ 80%' },
  utility: { n: 'สถานีน้ำ-ไฟโซลาร์', sz: 'S', cat: 'civic', cost: 70000, lv: 3, up: 700, fx: { power: 1 }, z: 'g', d: 'ค่าน้ำค่าไฟต้นทุน -25%' },
  bank: { n: 'ธนาคาร', sz: 'S', cat: 'civic', cost: 80000, inc: 1200, lv: 3, up: 900, fx: { bank: 1 }, z: 'gc', d: 'กู้เงินได้ ดอกเบี้ย 1%/เดือน' },
  hospital: { n: 'โรงพยาบาล', sz: 'L', cat: 'civic', cost: 150000, lv: 4, up: 3600, fx: { happy: 6, health: 1 }, z: 'g', d: 'ผู้เช่าพอใจขึ้นมาก' },
  law: { n: 'สำนักงานทนาย', sz: 'S', cat: 'civic', cost: 50000, lv: 4, up: 800, fx: { law: 1 }, z: 'g', d: 'ตามค่าเช่าค้างได้ 60%' },
  insure: { n: 'บริษัทประกัน', sz: 'S', cat: 'civic', cost: 65000, inc: 700, lv: 4, up: 700, fx: { insure: 1 }, z: 'gc', d: 'ทำประกันตึก จ่ายค่าเสียหาย 80%' },
  court: { n: 'ศาลประจำเมือง', sz: 'L', cat: 'civic', cost: 160000, lv: 6, up: 2600, fx: { law: 2, happy: 2 }, z: 'g', d: 'ค่าเช่าค้างได้คืน 100%' },
  park: { n: 'สวนสาธารณะ', sz: 'L', cat: 'fun', cost: 36000, lv: 1, up: 700, fx: { happy: 7 }, z: 'rc', d: 'ความสุขสูงสุดต่อบาท' },
  water: { n: 'สวนน้ำสาดสุข', sz: 'L', cat: 'fun', cost: 200000, inc: 5500, lv: 5, up: 3000, fx: { happy: 6, tour: 3 }, z: 'c', d: 'ค่าตั๋ว + นักท่องเที่ยว' },
  fun: { n: 'สวนสนุกชิงช้าสวรรค์', sz: 'L', cat: 'fun', cost: 240000, inc: 6500, lv: 6, up: 3500, fx: { happy: 7, tour: 3 }, z: 'c', d: 'ค่าตั๋ว + นักท่องเที่ยว' },
  teak: { n: 'บ้านเรือนไทยใต้ถุนสูง', sz: 'S', cat: 'rent', cost: 62000, units: 1, base: 6400, lv: 2, up: 300, z: 'r', d: 'ไม้สัก หลังคาจั่วสูง ผู้เช่ารักสงบ' },
  sino: { n: 'ตึกชิโนโปรตุกีส', sz: 'S', cat: 'rent', cost: 58000, units: 2, base: 4200, lv: 2, up: 400, z: 'rc', d: 'ซุ้มทางเดินใต้ตึก 2 ห้อง' },
  flatp: { n: 'แฟลตตำรวจ', sz: 'L', cat: 'rent', cost: 120000, units: 5, base: 2500, lv: 3, up: 900, z: 'g', force: 'police', fx: { safe: 1 }, d: '5 ห้อง จ่ายตรงเวลา เมืองปลอดภัยขึ้น' },
  flata: { n: 'แฟลตทหาร', sz: 'L', cat: 'rent', cost: 120000, units: 5, base: 2500, lv: 3, up: 900, z: 'g', force: 'soldier', fx: { happy: 1 }, d: '5 ห้อง จ่ายตรงเวลา' },
  noodle: { n: 'ก๋วยเตี๋ยวเรือยายแจ่ม', sz: 'S', cat: 'shop', cost: 22000, inc: 760, lv: 1, up: 350, z: 'rc', fx: { happy: 2 }, d: 'ลงทุนน้อย ขายได้ทั้งวัน' },
  massage: { n: 'นวดแผนไทยใบบัว', sz: 'S', cat: 'shop', cost: 42000, inc: 1250, lv: 2, up: 500, z: 'c', fx: { happy: 3, tour: 1 }, d: 'นักท่องเที่ยวชอบมาก' },
  catcafe: { n: 'คาเฟ่แมวเหมียว', sz: 'S', cat: 'shop', cost: 52000, inc: 1500, lv: 2, up: 700, z: 'rc', fx: { happy: 5 }, d: 'ความสุขสูงสุดในหมวดร้าน' },
  shabu: { n: 'ชาบูหม้อแดง', sz: 'S', cat: 'shop', cost: 60000, inc: 1750, lv: 3, up: 900, z: 'c', fx: { happy: 3 }, d: 'คนแน่นช่วงเย็น' },
  gym: { n: 'ค่ายมวยไทยซอย 9', sz: 'S', cat: 'shop', cost: 48000, inc: 1350, lv: 3, up: 600, z: 'rc', fx: { happy: 2, health: 1 }, d: 'ผู้เช่าสุขภาพดีขึ้น' },
  gas: { n: 'ปั๊มน้ำมันใบเขียว', sz: 'S', cat: 'shop', cost: 75000, inc: 2200, lv: 4, up: 1100, z: 'cg', d: 'รายได้ดีเมื่อรถเยอะ' },
  post: { n: 'ที่ทำการไปรษณีย์', sz: 'S', cat: 'civic', cost: 40000, inc: 420, lv: 2, up: 600, z: 'g', fx: { happy: 2 }, d: 'รายได้เล็กน้อย เมืองสะดวกขึ้น' },
  library: { n: 'ห้องสมุดประชาชน', sz: 'S', cat: 'civic', cost: 46000, lv: 2, up: 700, z: 'rg', fx: { happy: 4, edu: .5 }, d: 'ค่าเช่าทั้งเมือง +3%' },
  temple: { n: 'วัดทองละมุน', sz: 'X', cat: 'land', cost: 0, lv: 1, up: 0, z: 'w', fx: { happy: 6, tour: 1 }, d: 'ของชุมชน ซื้อขายไม่ได้ แต่ช่วยทำนุบำรุงได้' },
  terminal: { n: 'สถานีขนส่งหมอชิต', sz: 'X', cat: 'land', cost: 420000, inc: 9800, lv: 6, up: 4200, z: 't', fx: { tour: 2 }, d: 'คนต่างจังหวัดเข้าเมืองที่นี่' },
  mallglass: { n: 'ห้างสยามเจมส์', sz: 'X', cat: 'land', cost: 680000, inc: 16500, lv: 7, up: 7800, z: 'c', fx: { happy: 6, tour: 3 }, d: 'ห้างแก้วใจกลางเมือง ติดรถไฟฟ้า' },
  mallriver: { n: 'ห้างรัตนริมเจ้าพระยา', sz: 'X', cat: 'land', cost: 820000, inc: 20000, lv: 8, up: 9000, z: 'c', fx: { happy: 7, tour: 4 }, d: 'ห้างหรูริมแม่น้ำ มีท่าเรือหน้าห้าง' },
  airport: { n: 'สนามบินสุวรรณภูมิ', sz: 'A', cat: 'land', cost: 1200000, inc: 30000, lv: 9, up: 12000, z: 'a', fx: { tour: 5 }, d: 'เกาะสนามบิน เครื่องขึ้นลงทั้งวัน' },
};
const BCAT = [['rent', 'ปล่อยเช่า'], ['shop', 'ร้านค้า'], ['civic', 'บริการเมือง'], ['fun', 'พักผ่อน'], ['land', 'แลนด์มาร์ก']];
const ZONE = { r: ['ย่านพักอาศัย', '#8fd0b8'], c: ['ย่านการค้า', '#f6ab95'], g: ['ศูนย์ราชการ', '#8fb0e6'], t: ['ขนส่ง', '#f6c653'], w: ['เขตวัด', '#f0c25a'], a: ['สนามบิน', '#c3b5e8'] };
const ACTS = {
  noodle: ['ซดน้ำซุปเสียงดัง', 'สั่งเส้นเล็กต้มยำพิเศษ'], massage: ['นวดไหล่จนหลับ', 'แช่เท้าน้ำอุ่น'], catcafe: ['โดนแมวนั่งทับตัก', 'ถ่ายรูปแมวหน้าบึ้ง'], shabu: ['คีบหมูรอบที่ 12', 'แย่งลูกชิ้นกับเพื่อน'], gym: ['เตะกระสอบ 100 ที', 'ซ้อมมวยเหงื่อท่วม'], gas: ['เติมน้ำมันครึ่งถัง', 'เติมลมยาง'], post: ['ส่งพัสดุให้แม่', 'ต่อคิวรับของที่สั่งไว้'], library: ['อ่านนิยายจบเล่ม', 'หลับคาหนังสือ'], temple: ['ไหว้พระขอพร', 'ปล่อยนกปล่อยปลา', 'นั่งสมาธิใต้ต้นโพธิ์'], terminal: ['รอรถกลับบ้าน', 'ซื้อของฝากขึ้นรถ'], mallglass: ['ตากแอร์ดูของ', 'ลองรองเท้าคู่ใหม่'], mallriver: ['ถ่ายรูปริมแม่น้ำ', 'เดินตลาดน้ำในห้าง'], airport: ['ลากกระเป๋าวิ่งไปเกต', 'มารับเพื่อน'], flatp: ['ตากผ้าหน้าระเบียง'], flata: ['ตากผ้าหน้าระเบียง'],
  cafe: ['จิบลาเต้นั่งเหม่อริมหน้าต่าง', 'ปั่นงานส่งก่อนเที่ยงคืน', 'เม้าท์กับบาริสต้าเรื่องแมว'], florist: ['เลือกช่อดอกไม้ให้คนพิเศษ', 'ถามวิธีเลี้ยงกระบองเพชรไม่ให้ตาย'], bakery: ['ต่อคิวซื้อครัวซองต์ร้อน ๆ', 'ลังเลระหว่างเค้กส้มกับชูครีม'], mart: ['อุ่นไส้กรอกชีส', 'คีบตุ๊กตามา 9 รอบแล้ว', 'ซื้อบะหมี่ปลายเดือน'], cinema: ['ดูหนังรักน้ำตาไหล', 'กินป๊อปคอร์นหมดก่อนหนังเริ่ม'], school: ['นั่งเรียนวิชาเลข', 'ซ้อมเต้นหน้าเสาธง', 'แอบหลับหลังห้อง'], police: ['แจ้งจักรยานหาย', 'คุยกับดาบเรื่องหมาจร'], fire: ['ซ้อมรูดเสา', 'ล้างรถดับเพลิง'], hospital: ['ตรวจสุขภาพประจำปี', 'รับยาแก้แพ้', 'เยี่ยมเพื่อนที่เพิ่งผ่าไส้ติ่ง'], court: ['ฟังไกล่เกลี่ยเรื่องรั้วบ้าน', 'ยื่นเอกสาร'], law: ['ปรึกษาสัญญาเช่า', 'อ่านสัญญาตัวเล็ก ๆ'], insure: ['ทำประกันให้เปียโน', 'เคลมกระจกหน้าต่าง'], bank: ['ฝากเงินค่าขนม', 'ขอสินเชื่อเปิดร้าน'], utility: ['จดมิเตอร์น้ำ', 'เช็ดแผงโซลาร์'], hotel: ['เช็กอินพร้อมกระเป๋า 4 ใบ', 'กินบุฟเฟต์เช้า'], home: ['กลับบ้านไปพัก', 'นอนกลิ้งบนเตียง', 'ทำกับข้าวเย็น', 'ดูซีรีส์ต่ออีกตอน'], plaza: ['นั่งฟังเสียงน้ำพุ', 'ให้อาหารนกพิราบ', 'ถ่ายรูปคู่กับน้ำพุ', 'รอเพื่อนที่นัดไว้'], stroll: ['เดินเล่นรับลม', 'พาตัวเองออกมาย่อยอาหาร', 'เดินฮัมเพลง'],
};
const ROOMACT = { sleep: ['หลับปุ๋ย', 'นอนกลิ้งอ่านการ์ตูน'], sit: ['นั่งเล่นมือถือ', 'นั่งถักไหมพรม'], cook: ['ผัดกะเพราไข่ดาว', 'ต้มมาม่าใส่ไข่'], tv: ['ดูซีรีส์ตอนจบ', 'ดูบอลลุ้นหน้าดำ'], bath: ['อาบน้ำร้องเพลง', 'แปรงฟัน 2 นาทีเป๊ะ'], study: ['อ่านหนังสือสอบ', 'จัดชั้นหนังสือตามสี'], play: ['เล่นเกมไม่ยอมนอน', 'หัวเราะลั่นห้อง'], work: ['ประชุมออนไลน์', 'แก้งานรอบที่ 7'], eat: ['กินข้าวกับแกงจืด', 'หั่นแตงโม'], music: ['ซ้อมเพลงเดิมรอบที่ 20', 'เปิดเพลงคลอเบา ๆ'], plant: ['รดน้ำต้นไม้', 'คุยกับต้นไม้'], relax: ['นั่งชิลเงียบ ๆ', 'ถ่ายรูปห้องลงโซเชียล'], light: ['นั่งใต้โคมไฟ'], store: ['พับผ้า'], cool: ['นั่งจ่อแอร์'], chore: ['รอผ้าซักเสร็จ'], care: ['พักผ่อนตามหมอสั่ง'], shop: ['จัดของขึ้นชั้น'], hotel: ['แพ็กกระเป๋า'], civic: ['เข้าเวร'] };
const ISSUES = { pipe: ['ท่อน้ำรั่ว', 900], elec: ['ไฟช็อตเบรกเกอร์ตก', 1200], air: ['แอร์น้ำหยด', 1500], ant: ['มดบุกครัว', 500], lift: ['กลอนประตูพัง', 700] };
const TRAIT = [['เงียบสงบ', 0, .04], ['ชอบปาร์ตี้', -3, -.05], ['รักความสะอาด', 1, .02], ['ขี้ลืม', 0, -.14], ['ใจดีกับเพื่อนบ้าน', 3, 0], ['ประหยัดไฟ', 0, .03], ['เลี้ยงแมว', 1, 0], ['นอนดึก', -1, 0]];
const LVXP = [0, 0, 90, 220, 420, 700, 1080, 1600, 2300, 3200, 4500];

/* ---------- towns: 5×5 blocks, each with a zone, like a real plan ---------- */
/* S four small lots · L large lot · X landmark lot · P plaza · G woods · B beach · R river */
const TOWNS = {
  t1: { n: 'กรุงละมุน', sub: 'เมืองริมเจ้าพระยา มีวัด ห้าง หมอชิต สนามบิน และตึกมรดกของคุณยาย', bl: ['SLSLX', 'SSLSL', 'SLPXS', 'XSXSL', 'RRRRR'], zn: ['rrrgt', 'rrrgg', 'rcccc', 'wcccc', '.....'], trees: ['round', 'lime', 'sakura', 'round'], grass: '#93c465', cost: 0, lv: 1, mul: 1, train: 1,
    isl: [{ k: 'air', x: 107, y: 24, r: 0, n: 'เกาะสนามบิน', br: [87, 31, 97, 34] }, { k: 'gacha', x: 23, y: 103, r: 9.5, n: 'เกาะกาชา', br: [22, 71, 24, 96] }, { k: 'cat', x: -13, y: 32, r: 7.5, n: 'เกาะแมว', br: [-7, 31, 0, 33] }, { k: 'gate', x: 60, y: 99, r: 6, n: 'ประตูสู่อ่าวส้มโอ', to: 't2', br: [59, 71, 61, 95] }, { k: 'mill', x: 32, y: -13, r: 7.5, n: 'เกาะกังหัน', br: [31, -7, 33, 0] }],
    pre: { 0: ['house', 'teak', 0, 'house'], 1: ['school'], 2: ['rowhouse', 0, 'house', 'library'], 4: ['terminal'], 5: [0, 'house', 'sino', 0], 6: ['bakery', 0, 0, '*shophouse'], 7: ['park'], 8: ['police', 'post', 0, 'law'], 9: ['flatp'], 10: ['noodle', 'house', 0, 'mart'], 11: ['market'], 13: ['mallglass'], 14: ['cafe', 'gas', 0, 'gym'], 15: ['temple'], 16: ['massage', 0, 'cafe', 'florist'], 17: ['mallriver'], 18: ['cinema', 'shabu', 0, 'catcafe'], 25: ['airport'] } },
  t2: { n: 'อ่าวส้มโอ', sub: 'เมืองชายหาด นักท่องเที่ยวเยอะ เหมาะกับโรงแรมและร้านอาหาร', bl: ['SLSLS', 'LSPSL', 'SSLSS', 'LSLSL', 'BBBBB'], zn: ['rrrrr', 'grcrg', 'rrccc', 'ccccc', '.....'], trees: ['palm', 'round', 'palm', 'lime'], grass: '#a9cf6a', cost: 150000, lv: 4, mul: 1.25, tour: 3,
    isl: [{ k: 'gate', x: 98, y: 32, r: 6, n: 'ประตูสู่กรุงละมุน', to: 't1', br: [87, 31, 94, 33] }, { k: 'onsen', x: -13, y: 32, r: 7.5, n: 'เกาะน้ำพุร้อน', br: [-7, 31, 0, 33] }, { k: 'gate', x: 50, y: -12, r: 6, n: 'ประตูสู่ดอยหมอกหวาน', to: 't3', br: [49, -8, 51, 0] }, { k: 'gacha', x: 98, y: 58, r: 8, n: 'เกาะกาชา', br: [87, 57, 92, 59] }, { k: 'balloon', x: 14, y: -13, r: 7.5, n: 'เกาะบอลลูน', br: [13, -7, 15, 0] }],
    pre: { 0: ['house', 'teak', 0, 0], 1: ['park'], 2: [0, 'house', 'rowhouse', 0], 5: ['hospital'], 6: ['sino', 0, 'cafe', 0], 8: ['mart', 0, 'noodle', 0], 10: ['house', 0, 0, 'sino'], 11: [0, 'bakery', 0, 'library'], 13: ['shabu', 0, 'massage', 0], 14: [0, 'florist', 0, 'cafe'], 16: ['massage', 0, 'noodle', 0], 18: ['cafe', 'mart', 0, 0], 17: ['market'] } },
  t3: { n: 'ดอยหมอกหวาน', sub: 'เมืองบนดอย ซากุระบานทั้งปี ผู้เช่ารักสงบ', bl: ['GSLSG', 'SLSLS', 'SSPSX', 'SLSLS', 'GSLSG'], zn: ['rrrrr', 'rrggg', 'rrccw', 'rcccr', 'rrrrr'], trees: ['sakura', 'pine', 'sakura', 'maple'], grass: '#86c08a', cost: 380000, lv: 6, mul: 1.5, tour: 2,
    isl: [{ k: 'gate', x: 32, y: 98, r: 6, n: 'ประตูสู่อ่าวส้มโอ', to: 't2', br: [31, 87, 33, 94] }, { k: 'mill', x: 98, y: 32, r: 7.5, n: 'เกาะกังหัน', br: [87, 31, 93, 33] }, { k: 'gacha', x: 58, y: 99, r: 8, n: 'เกาะกาชา', br: [57, 87, 59, 93] }, { k: 'balloon', x: -13, y: 50, r: 7.5, n: 'เกาะบอลลูน', br: [-7, 49, 0, 51] }],
    pre: { 1: ['teak', 0, 'house', 0], 2: ['park'], 3: [0, 'house', 0, 'teak'], 5: ['house', 0, 0, 'house'], 6: ['school'], 7: ['post', 0, 'library', 0], 10: ['teak', 0, 'house', 0], 11: ['cafe', 'florist', 0, 0], 13: ['bakery', 0, 'catcafe', 0], 14: ['temple'], 15: ['house', 0, 0, 0], 17: ['noodle', 0, 'massage', 0], 21: [0, 'house', 'teak', 0], 23: ['house', 0, 0, 'house'] } },
};
const own = (T, f) => T.plots.filter(p => p && p.own && (!f || f(p)));
const occ = T => own(T).reduce((a, p) => a + (p.type == 'hotel' ? 0 : (p.units || []).filter(u => u.ten).length), 0);
const cnt = (T, k) => own(T, p => p.type == k).length, any = (T, k) => T.plots.filter(p => p && p.type == k && !p.wip).length;
const maxC = T => Math.max(0, ...own(T).flatMap(p => (p.units || []).map(u => comfort(u))));
const ready = T => own(T).reduce((a, p) => a + (p.units || []).filter(u => comfort(u) >= 25).length, 0), ownC = (T, c) => own(T, p => BT[p.type].cat == c).length, colN = G => Object.keys(G.col).length;
const MISS = {
  t1: [['จัดห้องให้พร้อมอยู่ 3 ห้อง', T => [ready(T), 3], 4000, 'เลื่อนไปที่ตึกแถวของเรา แตะแล้วกด “แต่งห้อง”'], ['หาผู้เช่าให้ครบ 3 ห้อง', T => [occ(T), 3], 6000, 'แตะตึก แล้วกด “หาผู้เช่า”'], ['เก็บของที่ตกตามถนน 5 ชิ้น', (T, G) => [G.st.pick, 5], 3000, 'แตะของที่เด้งอยู่ตามทางเดิน'], ['สุ่มกาชา 1 ครั้ง', (T, G) => [G.st.pull, 1], 3000, 'มีตั๋วฟรีให้ 3 ใบ ตู้อยู่ที่เกาะกาชา'], ['จ่ายบิลค่าน้ำค่าไฟใบแรก', (T, G) => [G.st.paid, 1], 4000, 'เปิดร้าน “บิล” เมื่อครบเดือน'], ['มีร้านค้าของตัวเอง 1 ร้าน', T => [ownC(T, 'shop'), 1], 8000, 'กด “สร้าง” แล้วเลือกร้าน'], ['ผู้เช่ารวม 6 คน', T => [occ(T), 6], 14000, 'สร้างตึกปล่อยเช่าเพิ่ม'], ['ทำห้องความสบาย 130', T => [maxC(T), 130], 14000, 'ใช้ธีมสีเดียวกัน 4 ชิ้นขึ้นไปได้โบนัส'], ['สร้างสถานีดับเพลิง', T => [any(T, 'fire'), 1], 20000, 'ลดความเสี่ยงไฟไหม้'], ['ยื่นภาษีครั้งแรก', (T, G) => [G.st.tax, 1], 15000, 'ภาษีมาทุก 3 เดือน'], ['สะสมกาชาครบ 1 ชุด', (T, G) => [Object.keys(G.setd).length, 1], 25000, 'เปิดสมุดสะสมในร้าน “กาชา”'], ['ผู้เช่ารวม 15 คน', T => [occ(T), 15], 60000, ''], ['เป็นเจ้าของแลนด์มาร์ก 1 แห่ง', T => [ownC(T, 'land'), 1], 150000, 'แตะหมอชิต ห้าง หรือสนามบิน แล้วซื้อกิจการ']],
  t2: [['ซื้อที่ดินและสร้างตึกแรกริมอ่าว', T => [own(T).length, 1], 15000, 'เปิดเมนูสร้าง'], ['ตกปลาได้ 3 ตัว', (T, G) => [G.st.fish, 3], 8000, 'แตะท่าน้ำที่มีรูปปลา'], ['มีตึกปล่อยเช่า 2 ตึก', T => [ownC(T, 'rent'), 2], 25000, ''], ['สร้างโรงแรม', T => [cnt(T, 'hotel'), 1], 60000, 'รายได้รายคืน'], ['สร้างสวนน้ำสาดสุข', T => [any(T, 'water'), 1], 70000, 'ดึงนักท่องเที่ยว'], ['ห้องความสบาย 160', T => [maxC(T), 160], 40000, ''], ['มีธุรกิจในอ่าว 8 แห่ง', T => [own(T).length, 8], 120000, '']],
  t3: [['ปล่อยเช่าเรือนไทยบนดอย', T => [cnt(T, 'teak'), 1], 30000, ''], ['สร้างโรงพยาบาลให้ชาวดอย', T => [any(T, 'hospital'), 1], 80000, ''], ['ผู้เช่ารวม 12 คน', T => [occ(T), 12], 90000, ''], ['ตั้งศาลประจำเมือง', T => [any(T, 'court'), 1], 90000, ''], ['สร้างสวนสนุกบนดอย', T => [any(T, 'fun'), 1], 150000, ''], ['ผู้เช่าทุกคนพอใจเฉลี่ย 80', (T, G) => [avgMood(G, T), 80], 200000, '']],
};
const BO = [0, 18, 36, 54, 72], PLC = {};
function plotsOf(id) { // [{x,y,sz,w,z,b}] in block order
  if (PLC[id]) return PLC[id]; const P = [], T = TOWNS[id]; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const c = T.bl[j][i], z = T.zn[j][i], x = BO[i], y = BO[j], b = j * 5 + i, add = (dx, dy, sz) => P.push({ x: x + dx, y: y + dy, sz, w: LOTW[sz], d: LOTW[sz], z, b }); if (c == 'S') for (const [p, q] of [[0, 0], [6, 0], [0, 6], [6, 6]]) add(p, q, 'S'); if (c == 'L') add(1, 1, 'L'); if (c == 'X') add(0, 0, 'X'); }
  const a = T.isl.find(i => i.k == 'air'); if (a) P.push({ x: a.x - 6, y: a.y - 9, sz: 'A', w: 16, d: 9, z: 'a', b: 25 }); return PLC[id] = P;
}

/* ---------- state ---------- */
let G = null; const EV = { on: {}, emit(k, ...a) { (this.on[k] || []).forEach(f => f(...a)); } }; const on_ = (k, f) => (EV.on[k] ||= []).push(f);
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[R() * a.length | 0], money = n => Math.round(n).toLocaleString('en-US');
const TN = () => G.towns[G.town], fmtT = t => `${String(t / 60 | 0).padStart(2, '0')}:${String((t % 60) / 10 | 0)}0`;
function newUnit(i = 0) { return { items: [], wall: i % 7, floor: i % 3 == 2 ? 1 : 0, ten: null, rent: 0 }; }
const FLN = type => IN[type] ? IN[type][4].length : 0, roomSize = type => IN[type] ? [IN[type][2], IN[type][3]] : [4, 3], roomsOf = p => p.units || p.rooms;
const WALLOF = { hospital: 7, school: 0, cafe: 5, bakery: 1, police: 3, florist: 6, law: 5, court: 5, cinema: 6, fire: 4, mart: 7, catcafe: 1, massage: 5, library: 0, temple: 0, mallriver: 0, mallglass: 6, airport: 3, terminal: 2, noodle: 5, shabu: 4, gym: 3, post: 0, bank: 0, insure: 2, gas: 7, utility: 7 }, FLOF = { hospital: 3, bakery: 2, court: 6, bank: 6, police: 4, fire: 4, mart: 3, mallriver: 6, mallglass: 6, airport: 6, terminal: 4, gym: 4, gas: 4, utility: 4, noodle: 4, temple: 5, cinema: 5, library: 5 };
/* hand-planned floors for the big public places: 'item x y turn' */
const LAY = {
  mallriver: ['lux .5 0;lux 1.5 0;lux 2.5 0;mann 4 0;mann 5 0;lux 6 0;lux 7 0;atm 8.5 0;lux 0 1.5 1;lux 0 2.5 1;mann 0 4 1;mann 0 5 1;icec 0 6 1;mfount 3.5 3;perf 1.5 2.5;perf 6.5 2.5;escal 7.5 4.5;kioskm 2 6;mann 4 6.5;kioskm 6 6.5', 'shoes .5 0;shoes 1.5 0;shoes 2.5 0;shoes 3.5 0;mann 5 0;mann 6 0;shoes 7 0;shoes 8 0;mann 0 1.5 1;mann 0 2.5 1;shoes 0 4 1;shoes 0 5 1;cashier 0 6 1;perf 2 2;perf 4.5 2;mann 2 4.5;mann 3.5 4.5;mann 5 4.5;escal 7.5 2;escal 7.5 4.5;kioskm 3 6.5', 'icec .5 0;icec 1.5 0;cashier 2.5 0;icec 3.5 0;claw 5 0;claw 5.5 0;claw 6 0;claw 6.5 0;claw 7 0;atm 8.5 0;icec 0 2 1;cashier 0 3.5 1;claw 0 5 1;claw 0 5.5 1;claw 0 6 1;fcourt 1.5 1.5;fcourt 3.5 1.5;fcourt 5.5 1.5;fcourt 1.5 4;fcourt 3.5 4;fcourt 5.5 4;escal 7.5 3.5'],
  mallglass: ['perf .5 0;perf 2.5 0;lux 4.5 0;lux 5.5 0;mann 7 0;mann 8 0;lux 0 2 1;lux 0 3 1;lux 0 4 1;atm 0 5.5 1;kioskm 0 6.5 1;mfount 4 3;mann 2 2.5;mann 2 4.5;mann 7 2.5;escal 8 4.5;cake 4 6.5;kioskm 6.5 6', 'mann .5 0;mann 1.5 0;mann 2.5 0;shoes 4 0;shoes 5 0;shoes 6 0;shoes 7 0;cashier 8.5 0;shoes 0 1.5 1;shoes 0 2.5 1;mann 0 4 1;mann 0 5 1;lux 2 2.5;lux 3 2.5;perf 4.5 2.5;mann 2 5;mann 3.5 5;mann 5 5;escal 7.5 2;escal 7.5 4.5', 'cake .5 0;cake 1.5 0;cashier 2.5 0;arcade 4 0;arcade 4.5 0;arcade 5 0;arcade 5.5 0;arcade 6 0;arcade 6.5 0;atm 8 0;arcade 0 2 1;arcade 0 2.5 1;arcade 0 3 1;cake 0 4.5 1;cashier 0 5.5 1;fcourt 1.5 1.5;fcourt 3.5 1.5;fcourt 5.5 1.5;fcourt 1.5 4;fcourt 3.5 4;fcourt 5.5 4;escal 8 3.5'],
  airport: ['checkin .5 0;checkin 2.5 0;checkin 4.5 0;checkin 6.5 0;fboard 9 0;atm 11.5 0;icec 12 0;bcart 0 2;bcart .5 2;gate 2 2.5;gate 4.5 2.5;gate 2 4;gate 4.5 4;scanb 7.5 2.5;scanb 9.5 2.5;luggage 11 2.5;luggage 7 4.5;belt 9 4', 'duty .5 0;duty 2 0;duty 3.5 0;duty 5 0;fboard 7 0;icec 9.5 0;duty 11 0;duty 0 1.5 1;gate 1.5 1.5;gate 4 1.5;gate 6.5 1.5;gate 9 1.5;gate 1.5 3;gate 4 3;gate 6.5 3;gate 9 3;gate 1.5 4.5;gate 4 4.5;gate 6.5 4.5;luggage 11.5 3;atm 12 4'],
  terminal: ['tcount .5 0;tcount 2.5 0;tcount 4.5 0;tboard 7 0;queue 9 0;vendm 0 1.5 1;vendm 0 2 1;tseat 1.5 2;tseat 4 2;tseat 6.5 2;tseat 1.5 3.5;tseat 4 3.5;tseat 6.5 3.5;luggage 8.5 2.5;fan 0 3 1', 'goods .5 0;goods 1.5 0;goods 2.5 0;vendm 4 0;vendm 4.5 0;tboard 5.5 0;goods 8 0;goods 0 1.5 1;goods 0 2.5 1;tseat 2 1.5;tseat 4.5 1.5;tseat 7 1.5;tseat 2 3;tseat 4.5 3;tseat 7 3;luggage 1.5 4;fan 9 2.5'],
  hospital: ['nstat .5 0;medcab 3 0;medcab 4 0;hscale 5.5 0;wchair 6 0;medcab 0 1.5 1;wait 1 2;wait 3 2;wait 1 3;wait 3 3;trolley 5 2;wchair 5.5 3', 'hbed .5 0;drip 1.5 0;monitor 2 0;hbed 2.5 0;drip 3.5 0;monitor 4 0;hbed 4.5 0;drip 5.5 0;monitor 6 0;baby 1 3.5;baby 2.5 3.5;trolley 4 3.5;medcab 5 3.5', 'xray .5 0;olamp 2 0;monitor 3 0;trolley 3.5 0;dental 4.5 0;medcab 5.5 0;curtain 0 2 1;hbed 1 2;drip 2 2;hscale 3 3;wchair 4 3;medcab 5 3.5'],
  school: ['black .5 0;tdesk 3 0;globe 4 0;locker 5 0;locker 6 0;skel 0 .5 1;sdesk 1 1;sdesk 2 1;sdesk 3 1;sdesk 4 1;sdesk 1 2.5;sdesk 2 2.5;sdesk 3 2.5;sdesk 4 2.5;lab 5.5 1.5;lab 5.5 2.5', 'comp .5 0;comp 1.5 0;comp 2.5 0;shelf 4 0;shelf 5 0;trophy 6 0;easel 0 1.5 1;drum .5 2.5;xylo 2 2.5;gymmat 3.5 1.5;gymmat 3.5 2.5;easel 5.5 1.5;easel 6 1.5;podium 6 3'],
  temple: ['offer 1 0;siamsi 3 0;donat 3.5 0;thamma 0 1.5 1;tmat 1.5 1.5;tmat 1.5 3.5;tbell 0 3 1;lotus 0 4.5;fan 3.5 5'],
  court: ['judge 2 0;flagp 1.5 0;flagp 4 0;scale 5 0;steno .5 .5;witn 5 1;crail 1.5 1.5;crail 3 1.5;lawt 1 2;lawt 3.5 2;pew .5 3.5;pew 2.5 3.5;pew 4.5 3.5'],
};
function layOut(u, str, th, W, D) { u.items = []; for (const q of str.split(';')) { const [f, x, y, r] = q.split(' '), it = { f, x: +x, y: +y, r: +(r || 0), t: th }; if (FURN[f] && fits(u.items, it, W, D)) u.items.push(it); } return u; }
function starter(type, v, full) { // a new place opens with its own basics; the player adds the rest
  const L = PF[type].split(' '), n = FLN(type), [w, d] = roomSize(type), big = w * d > 24; return Array.from({ length: n }, (_, f) => { const u = newUnit(v + f); u.wall = WALLOF[type] ?? 0; u.floor = FLOF[type] ?? 1; const take = L.filter((k, i) => type == 'hotel' ? 0 : (i % n) == f || (big && !FURN[k].wall)); if (type == 'hotel') { autoFurnish(u, w, d, (f ? 'hking night wardrobe tv arm floorlamp tub toilet basin rug4 curt pic1' : 'recep luggage hsofa chandel statue rubber rug1 buffet pic1') + '', f); return u; } if (full && LAY[type]) { layOut(u, LAY[type][f % LAY[type].length], (v + f) % 5, w, d); for (const k of L.filter(k => FURN[k].wall)) for (let x = 1; x <= w - 1; x += 1.5) { const it = { f: k, x, y: 0, r: 0, t: 0 }; if (fits(u.items, it, w, d)) { u.items.push(it); break; } } return u; } const rep = full ? take.concat(take.filter(k => /sdesk|ctable|ntable|seats|hbed|goods|gate|tseat|fcourt|pew|rtable|wait|lux|shoes|mann|duty|shabut/.test(k))).concat(big ? take.filter(k => /seat|gate|lux|mann|shoes|fcourt|sdesk|hbed|duty|perf/.test(k)) : []) : take.slice(0, 5); autoFurnish(u, w, d, rep.join(' '), (v + f) % 5); return u; });
}
const outU = () => ({ items: [], wall: 0, floor: 0 });
/* a few things already stand on public squares; the same ones every time */
const OUTS = {}; function outStart(type, seed) { const k = type + seed; if (OUTS[k]) return OUTS[k]; const u = outU(), L = PF[type].split(' '), r = rng(seed * 97 + type.length); for (let i = 0; i < 400 && u.items.length < 6; i++) { const f = L[Math.floor(r() * L.length)], it = { f, x: Math.floor(r() * 15) / 2, y: Math.floor(r() * 15) / 2, r: 0, t: i % 5 }; if (!u.items.some(q => q.f == f) && outFits(type, u.items, it)) u.items.push(it); } return OUTS[k] = u; }
function newB(type, v, mine) { const b = { type, v, own: mine ? 1 : 0, pend: 0, lvl: 1 }; const t = BT[type]; if (t.units) { if (mine || type == 'hotel') b.units = type == 'hotel' ? starter('hotel', v, 1) : Array.from({ length: t.units }, (_, i) => newUnit(i)); } else if (mine && IN[type]) b.rooms = starter(type, v, 0); else if (mine) b.rooms = [outU()]; return b; }
/* rooms of townsfolk are made up on the spot (same every time) and never saved */
const GUEST = new Map(); function roomsLook(p, key) { const r = roomsOf(p); if (r) return r; if (GUEST.has(key)) return GUEST.get(key); let q; if (BT[p.type].units) { const [w, d] = roomSize(p.type); q = Array.from({ length: FLN(p.type) }, (_, f) => { const s = SETS[Math.floor(h2(p.v * 7 + f, parseInt(key.slice(3)) || 0) * SETS.length)], u = newUnit(p.v + f); autoFurnish(u, w, d, s[1], (p.v + f) % 5); u.guest = 1; return u; }); } else q = starter(p.type, p.v, 1); GUEST.set(key, q); return q; }
function newTown(id) { const P = plotsOf(id), T = { id, plots: P.map(() => null), mi: 0, apps: [] }, pre = TOWNS[id].pre; let n = 0; const at = {}; P.forEach((p, i) => (at[p.b] ||= []).push(i)); for (const b in pre) pre[b].forEach((k, q) => { if (!k || at[b][q] == null) return; const mine = k[0] == '*'; if (mine) k = k.slice(1); T.plots[at[b][q]] = newB(k, (n++ * 5 + q) % 6, mine); }); return T; }
const NOW = () => G.day * DAYMIN + G.t;
function newGame() {
  G = { v: 2, money: 30000, xp: 0, lv: 1, day: 1, t: 8 * 60, town: 't1', towns: { t1: newTown('t1') }, tid: 1, ten: {}, bills: [], pol: { elec: 7, water: 20, auto: 0, insure: 0, coll: 0 }, loan: 0, led: { rent: 0, shop: 0, util: 0, cost: 0, build: 0 }, qtr: { inc: 0, exp: 0 }, hist: [], st: { paid: 0, tax: 0, build: 0, fix: 0, pick: 0, pull: 0, fish: 0 }, inv: {}, col: {}, setd: {}, star: 0, tix: 3, feed: [], snd: 1, seen: 0 };
  const b = G.towns.t1.plots.find(p => p && p.own); autoFurnish(b.units[0], 4, 3, 'bed1 night desk shelfS closet rug1 curt pic1', 0); autoFurnish(b.units[1], 4, 3, 'mattress japt fan closet pic3', 1); moveIn(mkTenant('student'), b, 0, 't1'); G.money = 30000; refreshApps(G.towns.t1); newReq(); offerSp(G.towns.t1); return G;
}
function migrate(o) { // v0.1 saves: keep level and time, pay back what was built
  const val = Object.values(o.towns).reduce((a, T) => a + T.plots.reduce((s, p) => s + (p && p.own && BT[p.type] ? BT[p.type].cost : 0), 0), 0); newGame(); Object.assign(G, { money: Math.round(o.money + val * .8), xp: o.xp, lv: o.lv, day: o.day, snd: o.snd, loan: o.loan || 0 }); G.towns.t1.plots.forEach(p => { }); feed('เมืองขยายใหม่ทั้งหมด เงินลงทุนเดิมคืนให้แล้ว'); return G;
}
/* ---------- rooms ---------- */
const foot = it => { const f = FURN[it.f]; return it.r & 1 ? [f.d, f.w] : [f.w, f.d]; };
function fits(items, it, W, D, skip) {
  const f = FURN[it.f], [w, d] = foot(it); if (it.x < 0 || it.y < 0 || it.x + w > W || it.y + d > D) return false; if (f.wall) { if (it.r == 0 ? it.y != 0 : it.r == 1 ? it.x != 0 : true) return false; }
  for (const o of items) { if (o === skip) continue; const g = FURN[o.f]; if (!!g.wall != !!f.wall || !!g.flat != !!f.flat) continue; if (f.wall && o.r != it.r) continue; const [a, b] = foot(o); if (it.x < o.x + a && it.x + w > o.x && it.y < o.y + b && it.y + d > o.y) return false; } return true;
}
function autoFurnish(u, W, D, list, th) {
  u.items = []; for (const id of list.split(' ')) { const f = FURN[id]; if (!f) continue; let ok = false; const tryAt = (x, y, r) => { const it = { f: id, x, y, r, t: th }; if (!ok && fits(u.items, it, W, D)) { u.items.push(it); ok = true; } };
    if (f.flat) { tryAt(Math.round((W - f.w)) / 2, Math.round((D - f.d)) / 2 + .5, 0); tryAt(1, 2, 0); } else {
      const mid = ['ctable', 'dining2', 'dining4', 'sdesk', 'pew', 'japt', 'mat', 'coffee', 'pool', 'tramp', 'ball', 'garden', 'stool', 'bean', 'bbq', 'tent', 'curtain', 'seats', 'ntable', 'shabut', 'fcourt', 'hsofa', 'mfount', 'rtable', 'meet', 'ptable', 'gate', 'tseat', 'ring', 'matm', 'fmap', 'belt', 'cones', 'yarn', 'cbed', 'gymmat', 'perf', 'mann', 'rope', 'tmat', 'kidn', 'wait', 'lawt', 'hbed', 'olamp', 'mlift', 'escal', 'offer', 'crail', 'bask', 'claim', 'hmodel', 'gaspump', 'farch', 'dough', 'wrap', 'ctower', 'checkin', 'scanb', 'bcart', 'lotus', 'footm'].includes(id);
      if (!mid) { for (let x = 0; x <= W - f.w; x += .5) tryAt(x, 0, 0); for (let y = f.wall ? 0 : .5; y <= D - f.w; y += .5) tryAt(0, y, 1); }
      for (let y = 2; y <= D - f.d; y += 1) for (let x = 1.5; x <= W - f.w; x += 1.5) tryAt(x, y, 0); for (let y = 1; y <= D - f.d; y += .5) for (let x = 1; x <= W - f.w; x += .5) tryAt(x, y, 0); } } return u;
}
const SETS0 = [['นักศึกษาประหยัด', 'bed1 night desk shelfS closet fan rug1 curt pic3 cactus water', 1], ['คาเฟ่ในห้อง', 'bed2 night shelf sofa coffee record monstera floorlamp rug2 neon curt wshelf', 0], ['เกมเมอร์สุดขั้ว', 'capsule gaming tv bean aqua fridge rug3 neon acu shelfS', 2], ['บ้านคุณยาย', 'bed2 cupbd tvold rocking mat jar altar fan pic3 clock flowers', 4], ['เจ้าหญิงพาสเทล', 'bedcanopy vanity wardrobe mirror teddy arm rug5 curt pic1 night bonsai', 0], ['ลอฟต์หรู', 'bed2 sofaL tv fridge stove sink dining2 rug4 acu guitar rubber floorlamp', 3]];
const SETS = SETS0; const setCost = l => l.split(' ').reduce((a, k) => a + FURN[k].price, 0);
function comfort(u) {
  let s = 0; const seen = {}, tag = new Set(), th = {}; for (const it of u.items) { const f = FURN[it.f]; seen[it.f] = (seen[it.f] || 0) + 1; s += f.cf / seen[it.f]; tag.add(f.tag); th[it.t] = (th[it.t] || 0) + 1; }
  for (const k of ['sleep', 'light', 'store', 'eat', 'bath', 'plant', 'relax']) if (tag.has(k)) s += 3; if (Object.values(th).some(n => n >= 4)) s *= 1.1; if (!tag.has('sleep')) s *= .5; return Math.round(s);
}
const fx = T => { const o = { happy: Object.keys(G.setd || {}).length * 1.5 }; for (const p of T.plots) if (p && !p.wip) { for (const k in BT[p.type].fx || {}) o[k] = (o[k] || 0) + BT[p.type].fx[k]; if (p.own && p.rooms && !BT[p.type].inc) o.happy += decor(p) * 6; } if (typeof stf == 'function') { if (stf('clean')) o.happy += 1 + stf('clean'); o.happy += stf('garden'); if (stf('guard')) o.safe = (o.safe || 0) + 1; } if (typeof festNow == 'function' && festNow()) { o.happy += 4; o.tour = (o.tour || 0) + 2; } if (typeof projFx == 'function') projFx(T.id, o); return o; };
const locM = (T, b, shop) => { if (typeof locOf != 'function') return 1; const i = T.plots.indexOf(b); return i < 0 ? 1 : 1 + locOf(T, i, shop).m; };
function rentOf(b, u, T) { const e = fx(T); return Math.round(BT[b.type].base * locM(T, b) * (1 + (b.lvl - 1) * .15) * TOWNS[T.id].mul * (.7 + comfort(u) / 110) * (1 + Math.min(1.5, e.edu || 0) * .06) * (1 + (e.rentx || 0)) / 10) * 10; }
/* ---------- tenants ---------- */
function mkTenant(job) { const js = ['student', 'student', 'office', 'barista', 'nurse', 'teacher', 'chef', 'police', 'music', 'coder', 'artist', 'stream', 'grand', 'gramp', 'sales', 'doctor', 'lawyer', 'fire']; job = job || pick(js); const id = G.tid++, tr = R() * TRAIT.length | 0; return { id, seed: ri(1, 9999), job, name: pick(NAMES), inc: Math.round(JOBS[job].inc * (.85 + R() * .4) / 50) * 50, pay: Math.max(.45, Math.min(1, .82 + R() * .18 + TRAIT[tr][2])), tr, like: pick(['bed', 'live', 'kitchen', 'work', 'green', 'thai', 'play']), mood: 62, owe: 0 }; }
function refreshApps(T) { const n = 3 + Math.min(3, G.lv >> 1); T.apps = Array.from({ length: n }, () => mkTenant()); if (own(T, p => BT[p.type].force).length) T.apps.push(mkTenant('police'), mkTenant('soldier')); }
function moveIn(t, b, i, tid) { const u = b.units[i], T = G.towns[tid || G.town], r = rentOf(b, u, T); if (r > t.inc) return { ok: 0, why: 'ค่าเช่าเกินงบของเขา' }; if (!u.items.some(x => FURN[x.f].tag == 'sleep')) return { ok: 0, why: 'ห้องยังไม่มีที่นอน' }; u.ten = t.id; u.rent = r; t.din = G.day; t.home = [T.id, T.plots.indexOf(b), i]; G.ten[t.id] = t; T.apps = T.apps.filter(a => a !== t); gain(r, 'rent'); xp(8); feed(`${t.name} ย้ายเข้า${BT[b.type].n} ห้อง ${i + 1}`, t); EV.emit('pop', T.id); return { ok: 1, r }; }
function moveOut(t, why) { const [tid, pi, ui] = t.home, b = G.towns[tid].plots[pi]; if (b && b.units[ui]) { b.units[ui].ten = null; } delete G.ten[t.id]; feed(`${t.name} ย้ายออก — ${why}`, t); toast(`${t.name} ย้ายออก: ${why}`, 'bad'); EV.emit('pop', tid); }
function avgMood(G, T) { const a = Object.values(G.ten).filter(t => t.home[0] == T.id); return a.length ? Math.round(a.reduce((s, t) => s + t.mood, 0) / a.length) : 0; }
/* ---------- money ---------- */
function gain(n, k = 'shop') { G.money += n; G.led[k] = (G.led[k] || 0) + n; G.qtr.inc += n; }
function spend(n, k = 'cost') { if (G.money < n) return false; G.money -= n; if (k != 'build') { G.led.cost += n; G.qtr.exp += n; } else G.led.build += n; return true; }
function xp(n) { G.xp += n; while (G.lv < 10 && G.xp >= LVXP[G.lv + 1]) { G.lv++; EV.emit('level', G.lv); } }
function feed(s, who) { G.feed.unshift({ d: G.day, t: G.t, s, w: who ? [who.seed, who.job, who.name] : null }); if (G.feed.length > 60) G.feed.length = 60; EV.emit('feed'); }
const toast = (s, k) => EV.emit('toast', s, k);
/* progressive electricity + Ft + VAT, simplified from the Thai household tariff */
const ELT = [[200, 3], [200, 3.9], [1e9, 5]], FT = .16, WATER = 12;
function elecCost(u) { let c = 0, r = u; for (const [q, p] of ELT) { const k = Math.min(r, q); c += k * p; r -= k; if (r <= 0) break; } return (c + u * FT) * 1.07; }
const WATT = { cool: 70, tv: 22, light: 6, work: 26, play: 14, cook: 18, eat: 10, bath: 16, chore: 14, sleep: 4, shop: 20 };
const useOf = (u, t) => { let e = 38, w = 6; for (const i of u.items) { e += WATT[FURN[i.f].tag] || 0; if (FURN[i.f].tag == 'bath') w += 2; } if (t && t.tr == 5) e *= .7; return [Math.round(e), Math.round(w)]; };
const assess = p => BT[p.type].cost * (1 + (p.lvl - 1) * .5) * 12;
const PIT = [[15e4, 0], [15e4, .05], [2e5, .1], [25e4, .15], [25e4, .2], [1e6, .25], [3e6, .3], [1e12, .35]];
function pit(n) { let t = 0; for (const [q, r] of PIT) { const k = Math.min(n, q); t += k * r; n -= k; if (n <= 0) break; } return t; }
function monthly() {
  const it = [], add = (n, a, d) => { if (a > 0) it.push([n, Math.round(a), d]); }; let eU = 0, eC = 0, wU = 0, up = 0, rooms = 0, prem = 0;
  for (const id in G.towns) { const T = G.towns[id], e = fx(T), k = e.power ? .75 : 1; for (const p of own(T, p => !p.wip)) {
    const B = BT[p.type]; up += B.up; prem += B.cost * .006; let bu = B.units ? 25 : B.sz == 'X' || B.sz == 'A' ? 1400 : 140, bw = B.units ? 4 : 18;
    if (p.units) p.units.forEach((u, i) => { const t = u.ten && G.ten[u.ten]; if (p.type == 'hotel') { bu += 40; bw += 5; } if (!t) return; rooms++; const [ue, uw] = useOf(u, t); bu += ue; bw += uw; u.rent = rentOf(p, u, T); const inv = u.rent + ue * G.pol.elec + uw * G.pol.water; const late = R() > t.pay - (t.mood < 40 ? .15 : 0);
      if (late) { t.owe += inv; const rec = e.law >= 2 || (any(T, 'court')) ? 1 : e.law ? .6 : 0; if (rec) { const g = Math.round(t.owe * rec); p.pend += g; t.owe -= g; G.led.rent += g; G.qtr.inc += g; } else feed(`${t.name} ขอผ่อนผันค่าเช่า ${money(inv)} บาท`, t); } else { const g = inv + t.owe; p.pend += g; t.owe = 0; G.led.rent += g; G.qtr.inc += g; } });
    eU += bu; wU += bw; eC += elecCost(bu) * k; } }
  add('ค่าไฟฟ้า', eC, `${money(eU)} หน่วย ขั้นบันได + Ft + VAT`); add('ค่าน้ำประปา', wU * WATER * 1.07, `${money(wU)} หน่วย`); add('ค่าส่วนกลาง + ดูแลตึก', up, 'ช่าง แม่บ้าน ยาม'); add('ค่าเก็บขยะ', rooms * 25 + 60, `${rooms} ห้อง`); add('เน็ตส่วนกลาง', 590, 'ไฟเบอร์ทั้งซอย'); if (typeof stSalary == 'function') add('เงินเดือนทีมงาน', stSalary(), 'แม่บ้าน ช่าง ยาม คนสวน การตลาด'); if (G.pol.insure) add('เบี้ยประกันตึก', prem, 'คุ้มครอง 80%'); add('ดอกเบี้ยเงินกู้', G.loan * .01, '1% ต่อเดือน');
  pushBill('บิลประจำเดือนที่ ' + (mon() - 1), it); G.hist.push({ m: mon() - 1, ...G.led }); if (G.hist.length > 12) G.hist.shift(); G.led = { rent: 0, shop: 0, util: 0, cost: 0, build: 0 };
  if ((mon() - 1) % QTR == 0) { const tx = []; let land = 0; for (const id in G.towns) for (const p of own(G.towns[id])) land += assess(p) * (BT[p.type].cat == 'rent' ? .0008 : .003); const net = Math.max(0, G.qtr.inc * .7 - G.qtr.exp * .3), yr = net * 4, inc = pit(yr) / 4; tx.push(['ภาษีที่ดินและสิ่งปลูกสร้าง', Math.round(land), 'ที่พักอาศัย 0.08% / พาณิชย์ 0.3%'], ['ภาษีเงินได้จากค่าเช่า', Math.round(inc), `รายได้ ${money(G.qtr.inc)} หักเหมา 30%`]); pushBill('ภาษีไตรมาส', tx, 1); G.qtr = { inc: 0, exp: 0 }; }
  const m = avgAll(); if (m > 60) xp(Math.round((m - 50) / 2)); EV.emit('month');
}
const avgAll = () => { const a = Object.values(G.ten); return a.length ? a.reduce((s, t) => s + t.mood, 0) / a.length : 0; };
const mon = () => Math.ceil(G.day / MDAYS), leftM = () => MDAYS - ((G.day - 1) % MDAYS);
function pushBill(n, it, tax) { const b = { id: G.day + (tax ? 't' : 'b'), n, it, tot: it.reduce((a, x) => a + x[1], 0), due: G.day + 3, tax: tax || 0 }; G.bills.push(b); EV.emit('bill', b); if (G.pol.auto) payBill(b); }
function payBill(b) { if (!G.bills.includes(b)) return true; if (G.money < b.tot) { toast('เงินไม่พอจ่ายบิล ดูแท็บเงินกู้ได้', 'bad'); return false; } G.money -= b.tot; G.led.cost += b.tot; if (!b.tax) G.qtr.exp += b.tot; G.bills.splice(G.bills.indexOf(b), 1); G.st[b.tax ? 'tax' : 'paid']++; if (b.tax) xp(25); EV.emit('paid', b); checkM(); return true; }
/* ---------- time ---------- */
let DIS = null;
function daily() {
  G.day++; for (const id in G.towns) {
    const T = G.towns[id], e = fx(T), tour = (e.tour || 0) + (TOWNS[id].tour || 0), pop = occ(T) + 14;
    T.plots.forEach((p, i) => { if (!p) return; if (!p.own || p.wip) return; const B = BT[p.type];
      if (B.inc) p.pend += addL(Math.round(B.inc * TOWNS[id].mul * locM(T, p, 1) * (1 + (typeof stf == 'function' ? stf('market') * .04 : 0)) * (1 + (p.lvl - 1) * .25) * (.55 + Math.min(1.2, pop * .014) + tour * .05) * (1 + decor(p)) * (1 + (e.shopx || 0) + (TOWNS[id].night || 0)) * (.9 + R() * .2)), 'shop');
      if (p.type == 'hotel') { let n = 0; p.guests = 0; for (const u of p.units.slice(1)) { const c = comfort(u); if (c > 5 && R() < Math.min(.95, .25 + tour * .07 + c / 260)) { n += Math.round(B.base * TOWNS[id].mul * (.7 + c / 110)); p.guests++; } } p.pend += addL(n, 'rent'); }
      if (p.units && !p.issue && p.units.some(u => u.ten) && R() < .07) { p.issue = pick(Object.keys(ISSUES)); feed(`${ISSUES[p.issue][0]}ที่${B.n}`); toast(`${ISSUES[p.issue][0]}ที่${B.n} แตะตึกเพื่อซ่อม`, 'bad'); }
      if (G.pol.coll) collect(p); });
    for (const t of Object.values(G.ten)) if (t.home[0] == id) {
      const p = T.plots[t.home[1]], u = p.units[t.home[2]], c = comfort(u), lk = u.items.filter(i => FURN[i.f].cat == t.like).length; let g = 36 + Math.min(34, c * .34) + Math.min(9, lk * 3) + Math.min(22, e.happy || 0) - u.rent / t.inc * 16 - (G.pol.elec - 5) * 1.6 - (G.pol.water - 14) * .35 - (p.issue ? 16 : 0) - (G.cut ? 18 : 0) + (e.health ? 3 : 0); for (const o of p.units) if (o.ten && o.ten != t.id && G.ten[o.ten]) g += TRAIT[G.ten[o.ten].tr][1] * .7; if (typeof nbMood == 'function') g += nbMood(t); g = Math.max(4, Math.min(100, g)); t.mood = Math.round(t.mood + (g - t.mood) * .4); if (t.mood < 20 && !t.sp && R() < .5) moveOut(t, 'ไม่ค่อยมีความสุข'); }
    if (R() < .7) { const sp = T.apps.filter(a => a.sp); refreshApps(T); T.apps.unshift(...sp); } if (id == G.town) disaster(T, e);
  }
  for (const b of [...G.bills]) if (G.day > b.due && !G.cozy) { b.tot = Math.round(b.tot * 1.015); if (!b.late) { b.late = 1; toast('บิลเลยกำหนด โดนค่าปรับ 1.5% ต่อวัน', 'bad'); } } G.cut = !G.cozy && G.bills.some(b => !b.tax && G.day > b.due + 3) ? 1 : 0; if (G.cut) toast('ถูกตัดน้ำตัดไฟ! รีบจ่ายบิล', 'bad');
  if ((G.day - 1) % MDAYS == 0) monthly(); checkM(); EV.emit('day');
}
const decor = p => p.rooms ? Math.min(.6, p.rooms.reduce((a, u) => a + u.items.reduce((s, i) => s + FURN[i.f].cf, 0), 0) / (p.rooms.length * 260)) : 0;
const addL = (n, k) => { G.led[k] += n; G.qtr.inc += n; return n; };
function disaster(T, e) {
  const own_ = own(T, p => !p.wip && p.type != 'park'); if (!own_.length || G.day < 7 || DIS) return; const p = pick(own_), r = R();
  if (r < .022 * (e.fire ? .2 : 1)) DIS = { k: 'fire', p, n: 'ไฟไหม้ครัวเล็ก ๆ', s: `ควันโขมง${atN(p.type)} จะทำยังไงดี?`, c: Math.round(BT[p.type].cost * .12) }; else if (r > .97 + (e.safe ? .024 : 0)) DIS = { k: 'thief', p, n: 'ขโมยขึ้นตึก', s: `มีคนงัดประตู${atN(p.type)}`, c: Math.round(1500 + G.money * .04) }; else if (r > .5 && r < .52) DIS = { k: 'storm', p, n: 'พายุฝนกระหน่ำ', s: `หลังคา${BT[p.type].n}รั่ว`, c: Math.round(BT[p.type].cost * .07) }; else if (r > .4 && r < .44) DIS = { k: 'fest', p, n: 'ชาวซอยอยากจัดงานวัด', s: 'ช่วยออกค่าจัดงานไหม? ทุกคนจะอารมณ์ดีขึ้นมาก', c: 3000 + G.lv * 1000 };
  if (DIS && G.cozy && DIS.k != 'fest') DIS = null; if (DIS) EV.emit('event', DIS);
}
function solve(pay) { const d = DIS; DIS = null; if (!d) return; if (d.k == 'fest') { if (pay && spend(d.c)) { for (const t of Object.values(G.ten)) t.mood = Math.min(100, t.mood + 14); xp(20); feed('งานวัดสนุกมาก ทุกคนยิ้มกว้าง'); EV.emit('party'); } return; } let c = d.c; if (typeof stf == 'function' && stf('guard')) c = Math.round(c * (.9 - stf('guard') * .1)); if (G.pol.insure) { c = Math.round(c * .2); toast('ประกันจ่ายให้ 80%', 'good'); } if (pay) { G.money -= Math.min(G.money, c); G.led.cost += c; G.qtr.exp += c; feed(`จ่ายค่าซ่อม ${money(c)} บาท`); } else { if (d.p.units) for (const u of d.p.units) if (u.ten && G.ten[u.ten]) G.ten[u.ten].mood = Math.max(0, G.ten[u.ten].mood - 25); d.p.issue = 'pipe'; } }
function finish() { for (const id in G.towns) G.towns[id].plots.forEach((p, i) => { if (p && p.wip && prog(p) >= 1) { delete p.wip; feed(`${BT[p.type].n}สร้างเสร็จแล้ว!`); toast(`${BT[p.type].n}สร้างเสร็จแล้ว!`, 'good'); xp(Math.round(Math.min(120, BT[p.type].cost / 1500))); EV.emit('done', id, i); EV.emit('built', id, i); } }); }
const prog = p => p.wip ? Math.min(1, (NOW() - p.wip[0]) / p.wip[1]) : 1;
function step(min) { G.t += min; finish(); while (G.t >= DAYMIN) { G.t -= DAYMIN; daily(); } }
/* ---------- actions ---------- */
function build(i, type) { const T = TN(), B = BT[type], P = plotsOf(T.id)[i]; if (T.plots[i] || !lotOk(P, type) || G.lv < B.lv) return false; const c = costOf(type); if (!spend(c, 'build')) { toast('เงินไม่พอ', 'bad'); return false; } const b = newB(type, ri(0, 5), 1); b.wip = [NOW(), B.cost > 3e5 ? 2400 : B.cost > 9e4 ? 1500 : 800]; T.plots[i] = b; G.st.build++; feed(`เริ่มก่อสร้าง${B.n}`); EV.emit('built', T.id, i); checkM(); return true; }
const lotOk = (P, type) => P.sz == BT[type].sz && BT[type].z.includes(P.z);
const HOLY = ['temple', 'shrine'], buyCost = p => HOLY.includes(p.type) ? (p.type == 'shrine' ? 60000 : 20000) : Math.round(BT[p.type].cost * (BT[p.type].cat == 'civic' ? .5 : 1.35) * TOWNS[G.town].mul * dearT() / 100) * 100;
function takeover(i) { const T = TN(), p = T.plots[i], B = BT[p.type]; if (G.lv < B.lv) return false; if (!spend(buyCost(p), 'build')) { toast('เงินไม่พอซื้อกิจการ', 'bad'); return false; } const look = IN[p.type] ? roomsLook(p, T.id + ':' + i) : []; p.own = 1; p.pend = 0; if (B.units) { p.units = look.map(u => ({ ...u, items: u.items.map(x => ({ ...x })), ten: null, rent: 0 })); } else if (IN[p.type]) p.rooms = look.map(u => ({ ...u, items: u.items.map(x => ({ ...x })) })); else { const u = outStart(p.type, i); p.rooms = [{ ...u, items: u.items.map(x => ({ ...x })) }]; } xp(Math.min(150, Math.round(B.cost / 1500))); feed(`ซื้อกิจการ${B.n}แล้ว`); checkM(); EV.emit('built', T.id, i); return true; }
function raze(i) { const T = TN(), p = T.plots[i]; if (!p || !p.own || (p.units && p.units.some(u => u.ten)) || ['temple', 'airport', 'shrine', 'sampao'].includes(p.type)) return false; for (const u of roomsOf(p) || []) for (const it of u.items) if (FURN[it.f] && FURN[it.f].cat == 'gacha') G.inv[it.f] = (G.inv[it.f] || 0) + 1; G.money += Math.round(BT[p.type].cost * .5); T.plots[i] = null; feed(`รื้อ${BT[p.type].n} คืนเงินครึ่งหนึ่ง`); EV.emit('built', T.id, i); return true; }
const atN = k => (BT[k].n.startsWith('ที่') ? '' : 'ที่') + BT[k].n;
const dearT = () => typeof dear == 'function' ? dear(TN()) : 1; const costOf = type => Math.round(BT[type].cost * TOWNS[G.town].mul * dearT() / 100) * 100;
const upCost = p => Math.round(BT[p.type].cost * .45 * p.lvl / 100) * 100;
function upgrade(p) { if (p.lvl >= 5 || !spend(upCost(p), 'build')) { toast('เงินไม่พอ', 'bad'); return false; } p.lvl++; xp(12 * p.lvl); checkM(); return true; }
function collect(p) { const n = p.pend; if (n > 0) { if (!G.pol.coll) cnt_('coin'); G.money += n; p.pend = 0; EV.emit('coin', p, n); } return n; }
function fix(p) { const T_ = Object.values(G.towns).find(t => t.plots.includes(p)), c = Math.round(ISSUES[p.issue][1] * (T_ && any(T_, 'garage') ? .6 : 1)); if (!spend(c)) { toast('เงินไม่พอค่าซ่อม', 'bad'); return; } p.issue = null; delete p.issue; G.st.fix++; xp(5); feed('ช่างซ่อมเสร็จแล้ว ผู้เช่าโล่งใจ'); }
function checkM() { const T = TN(), M_ = MISS[T.id][T.mi]; if (!M_) return; const [a, b] = M_[1](T, G); if (a >= b && !T.rdy) { T.rdy = 1; EV.emit('mission'); } }
function claim() { const T = TN(), M_ = MISS[T.id][T.mi]; if (!M_ || !T.rdy) return 0; G.money += M_[2]; T.mi++; T.rdy = 0; xp(45); feed(`ภารกิจสำเร็จ: ${M_[0]}`); checkM(); return M_[2]; }
function travel(id) { if (!G.towns[id]) { const t = TOWNS[id]; if (G.lv < t.lv) { toast(`ต้องเลเวล ${t.lv}`, 'bad'); return false; } if (!spend(t.cost, 'build')) { toast('เงินไม่พอซื้อใบอนุญาตเมือง', 'bad'); return false; } G.towns[id] = newTown(id); refreshApps(G.towns[id]); } G.town = id; checkM(); return true; }
