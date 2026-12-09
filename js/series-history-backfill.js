// =====================================================
// 2025年8月の総合ランキング（Wayback Machine から復元・2026年12月）
// Autohome の販売ランキングは直近12か月しか取れず、サイトの控えは2025年9月から。
// Internet Archive（Wayback Machine）に、2025年8月の Autohome ランキングAPIの応答が1〜100位まで
// そろって保存されていたので、その1か月分だけを足す（ほかの月は上位20位程度しか残っておらず、
// グラフが途切れるため使わない）。2025年11月の保存版がサイトの控え（2025-11.csv）と
// 順位・台数・前月比まで一致し、2025年8月→控えの2025年9月の前月比もつながることを確認している。
//
// output/pipeline/ は private リポジトリからの同期で中身がそろえ直され、無いファイルは消えるので、
// この月の控えはそこに置かず、このファイルに持つ（js/ の追加ファイルは同期で消えない）。
//   ・販売履歴（window.SERIES_HISTORY、js/series-history.js）の総合に、まだ無い古い月を前に足す。
//     同期で同じ月が届くようになったら、そちらが優先される（既にある最初の月より前だけ足す）。
//   ・過去月の総合ランキング表は、控えの CSV が無い月だけ backfillRankRows() の行で描く（dashboard-core.js の loadData）。
//
// 行: [順位, 車系ID, 車名（当時）, 台数, 前月比（上昇がプラス、0は無し）, 価格帯（当時）]
// 車系: 車系ID → [車名, global_name, manufacturer, brand_id, manufacturer_ja, image_url]
// =====================================================
window.RANKING_BACKFILL = {"source":"Wayback Machine（Internet Archive）に保存された Autohome 販売ランキング（総合）","recovered":"2026-12-08","months":{
"2025-08":[[1,"7806","星愿",46057,0,"6.88-9.78万"],[2,"5769","Model Y",39413,1,"26.35-31.35万"],[3,"5714","宏光MINIEV",37828,1,"3.28-9.99万"],[4,"5964","秦PLUS",35800,-2,"7.98-17.98万"],[5,"448","轩逸",27695,0,"7.99-17.49万"],[6,"8087","海狮06新能源",25453,121,"13.98-16.38万"],[7,"7578","秦L",25380,-1,"9.98-15.38万"],[8,"7588","海豹06新能源",24353,3,"9.98-13.98万"],[9,"614","朗逸",24320,-1,"8.00-15.19万"],[10,"6814","博越L",24169,2,"9.99-14.97万"],[11,"6762","海鸥",23031,-2,"6.98-8.58万"],[12,"8003","问界M8",21537,-2,"35.98-44.98万"],[13,"6962","小米SU7",19848,-6,"21.59-29.99万"],[14,"7538","元UP",19647,17,"7.48-11.98万"],[15,"442","速腾",19074,1,"13.99-17.29万"],[16,"528","帕萨特",18695,3,"16.45-23.99万"],[17,"4274","途观L",18466,3,"18.68-26.68万"],[18,"770","RAV4荣放",18312,-5,"16.98-23.88万"],[19,"6004","星越L",17758,-2,"14.77-17.97万"],[20,"5346","Model 3",17739,36,"23.55-33.95万"],[21,"6428","卡罗拉锐放",17644,1,"12.98-18.48万"],[22,"496","迈腾",16969,-4,"17.49-24.69万"],[23,"7793","小米YU7",16548,73,"25.35-32.99万"],[24,"4693","瑞虎8",15695,0,"10.99-15.68万"],[25,"110","凯美瑞",15526,-10,"17.18-25.98万"],[26,"6998","小鹏MONA M03",15333,-5,"11.98-13.98万"],[27,"4744","探岳",15189,5,"19.89-25.99万"],[28,"6414","锋兰达",14920,-1,"12.88-18.48万"],[29,"6674","长安Lumin",14570,-1,"3.79-6.59万"],[30,"5770","哈弗大狗",14457,31,"12.39-14.99万"],[31,"6139","海豚",13968,-1,"9.98-12.98万"],[32,"4745","途岳",13693,1,"12.59-21.66万"],[33,"2429","逸动",13637,-7,"7.29-9.99万"],[34,"7981","海豹05 DM-i",13495,11,"7.98-10.38万"],[35,"7382","零跑C10",13384,5,"12.28-14.28万"],[36,"314","本田CR-V",13277,19,"18.59-26.39万"],[37,"5761","宋PLUS新能源",13098,-23,"13.58-18.08万"],[38,"18","奥迪A6L",12941,6,"42.79-65.68万"],[39,"5279","宋Pro新能源",12681,-4,"10.28-14.28万"],[40,"6664","艾瑞泽8",12577,1,"9.99-14.89万"],[41,"5179","长安CS75 PLUS",12179,-16,"11.39-13.99万"],[42,"66","宝马3系",12157,0,"31.99-39.99万"],[43,"7045","五菱缤果",12078,-9,"5.68-8.48万"],[44,"8158","银河A7",12078,162,"8.98-12.58万"],[45,"6298","元PLUS",11984,-9,"11.58-14.78万"],[46,"588","奔驰C级",11951,35,"33.48-38.06万"],[47,"3554","昂科威Plus",11929,5,"22.99-25.99万"],[48,"78","雅阁",11929,9,"17.98-23.88万"],[49,"4410","红旗H5",11882,-20,"15.98-21.58万"],[50,"4701","缤越",11761,3,"6.68-9.68万"],[51,"5472","威兰达",11509,-5,"17.38-26.48万"],[52,"6950","理想L6",11217,-29,"24.98-27.98万"],[53,"7815","宋L DM-i",11048,-16,"13.58-17.58万"],[54,"7552","长安X5 PLUS",10938,13,"6.99-10.39万"],[55,"5393","皓影",10772,5,"18.59-26.39万"],[56,"8045","乐道L90",10575,0,"26.58-29.98万"],[57,"3862","奔驰GLC",10349,15,"42.78-53.13万"],[58,"6924","熊猫",10318,-11,"2.99-5.39万"],[59,"7225","风云A9L",10243,80,"14.99-20.79万"],[60,"8006","零跑B01",10171,2,"8.98-14.97万"],[61,"7982","海狮05 EV",10157,-13,"11.78-13.78万"],[62,"8042","银河星耀8",10152,-13,"12.58-16.58万"],[63,"7935","日产N7",10148,26,"11.99-14.99万"],[64,"7207","问界M9",10067,-14,"46.98-58.98万"],[65,"4962","亚洲龙",10031,-26,"17.88-25.68万"],[66,"7650","银河E5",10010,-28,"10.78-17.98万"],[67,"4851","奥迪Q5L",9505,-2,"34.98-42.98万"],[68,"7975","长安启源Q07",9237,3,"12.98-17.18万"],[69,"5205","零跑C11",9221,-5,"14.88-20.98万"],[70,"7356","钛3",9081,-7,"13.38-19.38万"],[71,"197","奔驰E级",8800,-2,"45.18-59.98万"],[72,"7231","奔腾小马",8703,-29,"2.49-5.39万"],[73,"7864","银河星舰7",8332,-7,"9.78-13.08万"],[74,"7674","零跑C16",8032,12,"15.18-18.98万"],[75,"65","宝马5系",7989,-17,"43.99-52.59万"],[76,"7740","深蓝S05",7806,95,"11.99-14.99万"],[77,"6272","赛那SIENNA",7787,-3,"29.98-39.38万"],[78,"5499","汉",7758,-10,"16.58-23.58万"],[79,"4869","荣威i5",7718,-1,"6.89-12.58万"],[80,"526","卡罗拉",7656,-21,"11.68-15.58万"],[81,"7298","哈弗猛龙新能源",7404,39,"16.58-20.88万"],[82,"8002","领克900",7380,3,"30.99-41.69万"],[83,"7712","铂智3X",7324,-1,"10.98-15.98万"],[84,"5273","星瑞",7212,-30,"9.87-14.67万"],[85,"4658","宝马X3",7079,-1,"34.99-44.99万"],[86,"6669","腾势D9",7052,-16,"30.98-60.06万"],[87,"7512","长安UNI-Z新能源",7049,0,"11.79-13.39万"],[88,"5976","AION Y",7030,-13,"9.98-14.58万"],[89,"7877","零跑B10",6926,-12,"9.98-14.98万"],[90,"8014","小鹏G7",6811,21,"19.58-22.58万"],[91,"3556","帝豪",6718,-40,"6.29-14.98万"],[92,"6459","岚图梦想家",6691,-16,"32.99-63.99万"],[93,"6606","捷途旅行者",6650,-14,"13.99-23.99万"],[94,"3495","传祺GS3",6578,5,"8.58-10.88万"],[95,"7649","iCAR 超级V23",6565,12,"10.98-17.48万"],[96,"771","汉兰达",6565,-8,"24.98-32.58万"],[97,"4683","捷途X70",6547,28,"10.69-14.99万"],[98,"633","宝来",6503,3,"11.29-14.39万"],[99,"5048","红旗HS5",6350,-19,"18.38-24.98万"],[100,"564","逍客",6222,-10,"12.59-17.49万"]]},
"series":{"18":["奥迪A6L","A6L","奥迪","33","Audi","./images/by_series/18_41287a14.png"],"65":["宝马5系","5シリーズ","宝马","15","BMW","./images/by_series/65_b36d38a9.png"],"66":["宝马3系","3シリーズ","宝马","15","BMW","./images/by_series/66_42d48ffb.png"],"78":["雅阁","アコード","本田","14","ホンダ","./images/by_series/78_cb6c81c5.png"],"110":["凯美瑞","カムリ","丰田","3","トヨタ","./images/by_series/110_4f1ef7a5.png"],"197":["奔驰E级","Eクラス","奔驰","36","Mercedes-Benz","./images/by_series/197_700e6fae.png"],"314":["本田CR-V","CR-V","本田","14","ホンダ","./images/by_series/314_7d207e8e.png"],"442":["速腾","サギター (Sagitar)","大众","1","Volkswagen","./images/by_series/442_fffabf8a.png"],"448":["轩逸","シルフィ","日产","63","日産","./images/by_series/448_1c5dc236.png"],"496":["迈腾","マゴタン (Magotan)","大众","1","Volkswagen","./images/by_series/496_5ac1491c.png"],"526":["卡罗拉","カローラ","丰田","3","トヨタ","./images/by_series/526_cb4ce1ad.png"],"528":["帕萨特","パサート (Passat)","大众","1","Volkswagen","./images/by_series/528_c8f3b593.png"],"564":["逍客","キャシュカイ","日产","63","日産","./images/by_series/564_bfd35545.png"],"588":["奔驰C级","Cクラス","奔驰","36","Mercedes-Benz","./images/by_series/588_e372ed03.png"],"614":["朗逸","ラヴィーダ (Lavida)","大众","1","Volkswagen","./images/by_series/614_14f7438d.png"],"633":["宝来","Bora","大众","1","Volkswagen","./images/by_series/633_16c748f6.png"],"770":["RAV4荣放","RAV4","丰田","3","トヨタ","./images/by_series/770_52fbc895.png"],"771":["汉兰达","ハイランダー","丰田","3","トヨタ","./images/by_series/771_8530e9a0.png"],"2429":["逸动","Eado","长安","76","長安","./images/by_series/2429_5ebb2e82.png"],"3495":["传祺GS3","GS3","广汽传祺","82","広汽伝祺","./images/by_series/3495_649cdfaf.png"],"3554":["昂科威Plus","Envision Plus","别克","38","Buick","./images/by_series/3554_5674c06a.png"],"3556":["帝豪","Geely Emgrand","吉利汽车","25","Geely（吉利）","./images/by_series/3556_4b6272ea.png"],"3862":["奔驰GLC","GLC","奔驰","36","Mercedes-Benz","./images/by_series/3862_b4d43335.png"],"4274":["途观L","ティグアンL (Tiguan L)","大众","1","Volkswagen","./images/by_series/4274_39847c63.png"],"4410":["红旗H5","H5","红旗","91","紅旗","./images/by_series/4410_30103952.png"],"4658":["宝马X3","X3","宝马","15","BMW","./images/by_series/4658_197f4d01.png"],"4683":["捷途X70","X70","捷途","319","Jetour（捷途）","./images/by_series/4683_34bc4ceb.png"],"4693":["瑞虎8","Tiggo 8","奇瑞","26","Chery（奇瑞）","./images/by_series/4693_a793f5bc.png"],"4701":["缤越","Coolray","吉利汽车","25","Geely（吉利）","./images/by_series/4701_3d6315ca.png"],"4744":["探岳","タイロン (Tayron)","大众","1","Volkswagen","./images/by_series/4744_8f249a49.png"],"4745":["途岳","トゥアレ (Tharu)","大众","1","Volkswagen","./images/by_series/4745_df3e78b5.png"],"4851":["奥迪Q5L","Q5L","奥迪","33","Audi","./images/by_series/4851_eeb1b11e.png"],"4869":["荣威i5","i5","荣威","19","Roewe（栄威）","./images/by_series/4869_ae80355f.png"],"4962":["亚洲龙","アバロン","丰田","3","トヨタ","./images/by_series/4962_f6b659db.png"],"5048":["红旗HS5","HS5","红旗","91","紅旗","./images/by_series/5048_ddf37158.png"],"5179":["长安CS75PLUS","CS75 Plus","长安","76","長安","./images/by_series/5179_00cc24d5.png"],"5205":["零跑C11","C11","零跑汽车","318","Leapmotor","./images/by_series/5205_21f37566.png"],"5273":["星瑞","Preface","吉利汽车","25","Geely（吉利）","./images/by_series/5273_199554b9.png"],"5279":["宋Pro新能源","Sealion 5 DM-i","比亚迪","75","BYD","./images/by_series/5279_778ff228.png"],"5346":["Model 3","モデル3","特斯拉","133","Tesla","./images/by_series/5346_3379b3ea.png"],"5393":["皓影","ブリーズ","本田","14","ホンダ","./images/by_series/5393_17d6451b.png"],"5472":["威兰达","ウィランダー","丰田","3","トヨタ","./images/by_series/5472_962ab92f.png"],"5499":["汉","Han","比亚迪","75","BYD","./images/by_series/5499_b8fa2d6b.png"],"5714":["宏光MINIEV","ウーリンMINIEV","五菱汽车","114","Wuling（五菱）","./images/by_series/5714_148c34d5.png"],"5761":["宋PLUS新能源","Song PLUS EV","比亚迪","75","BYD","./images/by_series/5761_bdacb10f.png"],"5769":["Model Y","モデルY","特斯拉","133","Tesla","./images/by_series/5769_4a812f82.png"],"5770":["长城大狗","長城大狗","哈弗","181","Haval（哈弗）","./images/by_series/5770_a06584ab.png"],"5964":["秦PLUS","Qin PLUS","比亚迪","75","BYD","./images/by_series/5964_aaf1c917.png"],"5976":["AION Y","AION Y","埃安","313","埃安","./images/by_series/5976_da874ce1.png"],"6004":["星越L","Monjaro","吉利汽车","25","Geely（吉利）","./images/by_series/6004_aef1d886.png"],"6139":["海豚","ドルフィン (Dolphin)","比亚迪","75","BYD","./images/by_series/6139_22e1d1bb.png"],"6272":["赛那SIENNA","シエナ","丰田","3","トヨタ","./images/by_series/6272_b55fa42a.png"],"6298":["元PLUS","Atto 3","比亚迪","75","BYD","./images/by_series/6298_05c713cc.png"],"6414":["锋兰达","フロントランダー","丰田","3","トヨタ","./images/by_series/6414_436399e7.png"],"6428":["卡罗拉锐放","カローラクロス","丰田","3","トヨタ","./images/by_series/6428_3209bada.png"],"6459":["岚图梦想家","Lantu Dreamer","岚图汽车","425","岚图汽车","./images/by_series/6459_553ed4a1.png"],"6606":["捷途旅行者","Jetour Traveller","捷途","319","Jetour（捷途）","./images/by_series/6606_b5af936b.png"],"6664":["艾瑞泽8","Arrizo 8","奇瑞","26","Chery（奇瑞）","./images/by_series/6664_18fbc799.png"],"6669":["腾势D9","デンツァD9 (Denza D9)","腾势","161","DENZA","./images/by_series/6669_30d1357e.png"],"6674":["长安Lumin","Lumin","长安启源","582","長安啓源","./images/by_series/6674_5af29aa1.png"],"6762":["海鸥","シーガル (Seagull)","比亚迪","75","BYD","./images/by_series/6762_2d03836b.png"],"6814":["博越L","Boyue L","吉利汽车","25","Geely（吉利）","./images/by_series/6814_69e99ceb.png"],"6924":["熊猫","Panda","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/6924_f9ee19a3.png"],"6950":["理想L6","L6","理想汽车","345","Li Auto","./images/by_series/6950_e63f24be.png"],"6962":["小米SU7","SU7","小米汽车","489","Xiaomi（小米）","./images/by_series/6962_1077f967.png"],"6998":["小鹏MONA M03","MONA M03","小鹏","275","Xpeng","./images/by_series/6998_c30bf1ac.png"],"7045":["五菱缤果","Bingo","五菱汽车","114","Wuling（五菱）","./images/by_series/7045_cbb36943.png"],"7207":["问界M9","AITO M9","AITO 问界","609","AITO（問界）","./images/by_series/7207_16bcf593.png"],"7225":["风云A9L","Fengyun A9L","奇瑞风云","634","Chery Fengyun（奇瑞風雲）","./images/by_series/7225_39da9a97.png"],"7231":["奔腾小马","Pony","奔腾","95","Bestune（奔騰）","./images/by_series/7231_1a527b9b.png"],"7298":["哈弗猛龙新能源","Raptor","哈弗","181","Haval（哈弗）","./images/by_series/7298_8d1e0cd8.png"],"7356":["钛3","チタン3","方程豹","577","Fangchengbao（方程豹）","./images/by_series/7356_77487f26.png"],"7382":["零跑C10","C10","零跑汽车","318","Leapmotor","./images/by_series/7382_bb96cd11.png"],"7512":["长安UNI-Z新能源","UNI-Z","长安","76","長安","./images/by_series/7512_10f7ea98.png"],"7538":["元UP","Atto 2","比亚迪","75","BYD","./images/by_series/7538_19575a94.png"],"7552":["长安X5 PLUS","X5 Plus","长安","76","長安","./images/by_series/7552_40dfd330.png"],"7578":["秦L","Qin L","比亚迪","75","BYD","./images/by_series/7578_712e81a6.png"],"7588":["海豹06","シール06 (Seal 06)","比亚迪","75","BYD","./images/by_series/7588_c8b995ad.png"],"7649":["iCAR 超级V23","iCAR V23","iCAR","476","iCAR（奇瑞）","./images/by_series/7649_fcad6b4a.png"],"7650":["银河E5","Galaxy E5","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/7650_0360415f.png"],"7674":["零跑C16","C16","零跑汽车","318","Leapmotor","./images/by_series/7674_7d44c636.png"],"7712":["铂智3X","bZ3X","丰田","3","トヨタ","./images/by_series/7712_17b0f5a9.png"],"7740":["深蓝S05","Deepal S05","深蓝汽车","530","Deepal（深藍）","./images/by_series/7740_358131db.png"],"7793":["小米YU7","YU7","小米汽车","489","Xiaomi（小米）","./images/by_series/7793_8e1156a4.png"],"7806":["星愿","Geely Xingyuan","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/7806_8b6617d4.png"],"7815":["宋L DM-i","Song L DM-i","比亚迪","75","BYD","./images/by_series/7815_feee8fe3.png"],"7864":["银河星舰7","Galaxy Starship 7","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/7864_8f148852.png"],"7877":["零跑B10","B10","零跑汽车","318","Leapmotor","./images/by_series/7877_b71faa6c.png"],"7935":["日产N7","N7","日产","63","日産","./images/by_series/7935_0268ef4f.png"],"7975":["长安启源Q07","Qiyuan Q07","长安启源","582","長安啓源","./images/by_series/7975_a54a57f0.png"],"7981":["海豹05 DM-i","シール05 DM-i (Seal 05 DM-i)","比亚迪","75","BYD","./images/by_series/7981_1610014d.png"],"7982":["海狮05 EV","シーライオン05 EV (Sealion 05 EV)","比亚迪","75","BYD","./images/by_series/7982_2e001ecf.png"],"8002":["领克900","Lynk & Co 09","领克","279","Lynk & Co","./images/by_series/8002_0dbf75c7.png"],"8003":["问界M8","AITO M8","AITO 问界","609","AITO（問界）","./images/by_series/8003_778ff228.png"],"8006":["零跑B01","B01","零跑汽车","318","Leapmotor","./images/by_series/8006_d84f675a.png"],"8014":["小鹏G7","G7","小鹏","275","Xpeng",""],"8042":["银河星耀8","Galaxy X8","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/8042_e0c54684.png"],"8045":["乐道L90","L90","乐道","612","ONVO（楽道）","./images/by_series/8045_f0fa0151.png"],"8087":["海狮06","シーライオン06 (Sealion 06)","比亚迪","75","BYD","./images/by_series/8087_a74f42d8.png"],"8158":["银河A7 EM","銀河A7 EM","吉利银河","575","Geely Galaxy（吉利銀河）","./images/by_series/8158_2a24ca7e.png"]}};

(function () {
  var B = window.RANKING_BACKFILL;
  if (!B || !B.months) return;
  var months = Object.keys(B.months).sort();
  if (!months.length) return;

  function addMonth(m, n) {
    var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1 + n;
    y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12;
    return y + '-' + String(mo + 1).padStart(2, '0');
  }

  // その月に復元できた件数（1位から何位まで）。復元していない月は 0
  window.backfillTop = function (month) {
    var list = B.months[month];
    return list ? list.length : 0;
  };

  // 過去月の総合ランキング表に使う行（控えの CSV を読んだ時と同じ形・文字列）。復元していない月は null
  window.backfillRankRows = function (month) {
    var list = B.months[month];
    if (!list) return null;
    return list.map(function (x) {
      var sid = x[1], s = B.series[sid] || [];
      return {
        rank: String(x[0]), name: x[2], global_name: s[1] || '', units: String(x[3]),
        delta_vs_last_month: x[4] ? String(x[4]) : '',
        link: 'https://www.autohome.com.cn/' + sid + '/#pvareaid=6861512',
        price: x[5] || '', image_url: s[5] || '', manufacturer: s[2] || '', brand_id: s[3] || '',
        manufacturer_ja: s[4] || '', series_id: sid, _backfill: true
      };
    });
  };

  // ===== 販売履歴（SERIES_HISTORY）の総合に古い月を足す =====
  var H = window.SERIES_HISTORY = window.SERIES_HISTORY || {};
  var got = {}, lastPrice = {};
  months.forEach(function (m) {
    B.months[m].forEach(function (x) {
      (got[x[1]] = got[x[1]] || {})[m] = { month: m, rank: x[0], units: x[3] };
      if (x[5]) lastPrice[x[1]] = x[5];
    });
  });
  Object.keys(got).forEach(function (sid) {
    var mine = got[sid], own = Object.keys(mine).sort();
    var h = H[sid];
    if (!h) {
      var s = B.series[sid] || [];
      h = H[sid] = { name: s[0] || '', global_name: s[1] || '', manufacturer_ja: s[4] || '',
                     price: lastPrice[sid] || '', image_url: s[5] || '' };
    }
    var cur = Array.isArray(h.overall) ? h.overall.filter(function (e) { return e && e.month; }) : [];
    var known = cur.map(function (e) { return e.month; }).sort();
    // 既にある最初の月より前の月だけ足す（既存の月と同じく、圏外の月は空白を入れずに詰める）
    var stop = known.length ? known[0] : addMonth(own[own.length - 1], 1);
    var add = own.filter(function (m) { return m < stop; }).map(function (m) { return mine[m]; });
    if (!add.length) return;
    h.overall = add.concat(cur);
    h.backfill = true;
  });

  // ===== 販売トレンドの注記（総合タブで、復元した月を含む車種のときだけ出す）=====
  var current = null;
  function setNote(on) {
    var el = document.getElementById('trendBackfillNote');
    if (el) el.hidden = !on;
  }
  function wrap(name, after) {
    var orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function () {
      var r = orig.apply(this, arguments);
      try { after.apply(this, arguments); } catch (e) { /* 注記が出ないだけ */ }
      return r;
    };
  }
  wrap('showTrend', function (carId) {
    current = carId;
    var h = H[carId];
    setNote(!!(h && h.backfill && h.overall));   // 最初に開くタブは総合（総合がある車種）
  });
  wrap('switchTrendTab', function (e, type) {
    var h = current && H[current];
    setNote(type === 'overall' && !!(h && h.backfill));
  });
  wrap('showSalesTrend', function () { current = null; setNote(false); });
})();
