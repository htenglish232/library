import remaining6 from './hki-learning-remaining-6.mjs';
import remaining7 from './hki-learning-remaining-7.mjs';
// Vietnamese learning notes keyed by the published game and question IDs.
// A second column translates the exact source quotation where available.
export const bilingual = {
  'grade6-hki-source-01': {
    1: ['Phú Quốc nằm ở tỉnh nào? Phú Quốc nằm ở Kiên Giang.', 'Nơi đó nằm ở Kiên Giang.'],
    2: ['Phú Quốc có sân bay quốc tế.', 'Phú Quốc có sân bay quốc tế và việc đi lại đến đó rất thuận tiện.'],
    3: ['Du khách có thể tham quan các làng chài, vườn quốc gia, chùa và đền.', 'Du khách có thể tham quan các làng chài, vườn quốc gia, chùa và đền.'],
    4: ['Phú Quốc là một hòn đảo rất đẹp ở Việt Nam.', 'Phú Quốc là một hòn đảo rất đẹp ở Việt Nam.'],
    5: ['Hải sản ở Phú Quốc rất ngon.', 'Nó rất ngon.'],
    6: ['Jem là anh hoặc em trai của Hannah.', 'Đó là anh/em trai mình, Jem.'],
    7: ['Lucy, bạn gái của Jem, có mái tóc dài màu nâu.', 'Đó là bạn gái cậu ấy, Lucy, cô gái xinh xắn có mái tóc dài màu nâu.'],
    8: ['Hannah có hai anh/em trai.', 'Hannah: Không, mình có hai anh/em trai, Jem và Alex.'],
    9: ['Cả hai đều cao và gầy.', 'Hannah: Hai anh/em ấy giống hệt nhau. Cả hai đều cao và gầy, có tóc ngắn màu nâu, mắt xanh lá và tai to.'],
    10: ['Hai anh/em trai của Hannah có tóc ngắn màu nâu, mắt xanh lá và tai to.', 'Hannah: Hai anh/em ấy giống hệt nhau. Cả hai đều cao và gầy, có tóc ngắn màu nâu, mắt xanh lá và tai to.'],
    11: ['Chọn từ có phần gạch chân phát âm khác các từ còn lại. Rich nghĩa là giàu.'],
    12: ['Chọn từ có phần gạch chân phát âm khác. Goes là dạng ngôi thứ ba số ít của go, nghĩa là đi.'],
    13: ['Vịnh Hạ Long là kỳ quan thiên nhiên hàng đầu ở Việt Nam.'],
    14: ['Nhà của ông mình ở Ninh Bình.'],
    15: ['Trên bàn không có quả chuối nào.'],
    16: ['Tìm lỗi sai. Bố mình đang làm việc lúc này. Viết đúng là “My father is working at the moment.”'],
    17: ['Cuộc sống ở nông thôn khá buồn tẻ. Ở đó không có nhiều việc để làm.'],
    18: ['Cái thước này dài hơn cái kia.'],
    19: ['Bạn chỉ giúp mình đường đến Chùa Cầu được không? Trước hết, hãy sang đường rồi rẽ trái.'],
    20: ['Biển KEEP CLEAN nghĩa là gì? Hãy giữ nơi này sạch sẽ, gọn gàng.'],
    21: ['Đó là một ngôi nhà cũ, khoảng 20 năm tuổi và không rộng lắm.'],
    22: ['Đó là một ngôi nhà cũ, khoảng 20 năm tuổi và không rộng lắm.'],
    23: ['Trên tầng có hai phòng ngủ nhưng không có phòng tắm.'],
    24: ['Phòng tắm ở tầng dưới, cạnh nhà bếp. Phòng khách có một lò sưởi cũ rất đẹp.'],
    25: ['Khu vườn trải xuống tận bãi biển. Vào mùa xuân và mùa hè, hoa nở khắp nơi.'],
    26: ['Ý chính của bài đọc là gì? Bài đọc nói về ngôi trường mới của người viết.', 'Ngôi trường mới của mình nằm ở một khu vực yên tĩnh, cách trung tâm thành phố không xa.'],
    27: ['Ngôi trường mới nằm ở đâu? Trường nằm ở một khu vực yên tĩnh.', 'Ngôi trường mới của mình nằm ở một khu vực yên tĩnh, cách trung tâm thành phố không xa.'],
    28: ['Trường có bao nhiêu học sinh? Hơn một nghìn học sinh.', 'Năm nay trường có 26 lớp với hơn một nghìn học sinh.'],
    29: ['Học sinh ở đó như thế nào? Các bạn chăm chỉ và tốt bụng.', 'Hầu hết các bạn đều chăm chỉ, năng động và đối xử tốt với nhau.'],
    30: ['Vì sao người viết yêu ngôi trường? Vì đây là nơi tuyệt vời để học và kết bạn.', 'Mình rất yêu trường vì đây là nơi tuyệt vời để học và kết bạn.'],
    31: ['Sắp xếp các cụm từ để diễn tả việc mẹ đang tưới cây trong vườn.'],
    32: ['Sắp xếp đoạn hội thoại hỏi và chỉ đường. Đi thẳng đến vòng xuyến rồi rẽ theo lối thứ hai bên trái.'],
    33: ['Mặc áo khoác ấm vào mùa đông là một ý hay. Bạn nên mặc áo khoác ấm vào mùa đông.'],
    34: ['Trong vườn nhà mình có nhiều hoa. Câu viết lại giữ nguyên ý: Vườn nhà mình có nhiều hoa.'],
    35: ['Cuối tuần này đi thăm Bảo tàng Quốc gia nhé? Cả hai cách nói đều là lời rủ cùng đi.'],
    36: ['Câu gốc nói Hà Nội nhỏ hơn thành phố Bình Dương. Câu viết lại đảo đối tượng so sánh: thành phố Bình Dương lớn hơn Hà Nội.']
  },
  'grade7-hki-source-01': {
    1: ['Bún bò Huế giống phở.'],
    2: ['Để nấu bún bò Huế, người ta dùng nhiều loại gia vị khác nhau.'],
    3: ['Bạn có thể chọn bún bò Huế loại dùng thịt lợn hoặc loại dùng thịt bò.'],
    4: ['Người Huế ăn đồ cay nhiều hơn.'],
    5: ['Huế là nơi có món bún bò Huế ngon nhất.'],
    6: ['Nghệ thuật vẽ tranh đường phố bắt đầu khi nào? Vào thế kỷ XVI.', 'Vào thế kỷ XVI, các nghệ sĩ bắt đầu dùng phấn để vẽ trên vỉa hè.'],
    7: ['Tại một sự kiện vẽ tranh đường phố, bạn có thể tự mình trở thành họa sĩ.', 'Hãy tham gia và tự mình trở thành một họa sĩ nhé!'],
    8: ['Lễ hội vẽ tranh đường phố Lake Worth diễn ra hằng năm.', 'Lễ hội bắt đầu năm 1994 và nay diễn ra vào tháng Hai hằng năm với sự hỗ trợ của các nghệ sĩ và tình nguyện viên.'],
    9: ['Lễ hội vẽ tranh đường phố Lake Worth là một trong những sự kiện lớn nhất ở Hoa Kỳ.', 'Lễ hội vẽ tranh đường phố Lake Worth là một trong những sự kiện lớn nhất ở Hoa Kỳ.'],
    10: ['Khoảng 600 họa sĩ tham gia lễ hội vẽ tranh đường phố Lake Worth.', 'Khoảng 600 họa sĩ vẽ trên vỉa hè, biến đường phố thành một phòng trưng bày nghệ thuật khổng lồ.'],
    11: ['Chọn từ có phần gạch chân phát âm khác. Brushed nghĩa là đã chải hoặc đã đánh bằng bàn chải.'],
    12: ['Chọn từ có trọng âm khác. Puppet nghĩa là con rối.'],
    13: ['Gia đình mình thích làm vườn vì có thể bán hoa kiếm tiền.'],
    14: ['Mùa đông năm ngoái, chúng tôi đã tặng rau cho một trường mầm non.'],
    15: ['Giờ mình phải ra chợ. Không còn thức ăn cho bữa tối.'],
    16: ['Sốt là tình trạng thân nhiệt cao bất thường.'],
    17: ['Ngôi nhà mới của cô ấy không lớn bằng ngôi nhà cũ.'],
    18: ['Tìm lỗi sai. Vào dịp Giáng sinh, chúng tôi nhận nhiều quà từ bố mẹ và họ hàng. Dùng “at Christmas”.'],
    19: ['Lisa kể rằng hè năm ngoái nhóm của bạn ấy đã cung cấp thức ăn cho trẻ em vô gia cư ở Hà Nội. Hãy chọn phản hồi phù hợp của Kim.'],
    20: ['Biển này có nghĩa gì? Không hái hoa.'],
    21: ['Sau giờ học, Mark thường cưỡi ngựa đến câu lạc bộ cưỡi ngựa gần nhà.'],
    22: ['Cậu ấy cũng rất thích âm nhạc.'],
    23: ['Cậu ấy đi tập hát hợp xướng hai lần mỗi tuần, vào tối thứ Tư và tối thứ Bảy.'],
    24: ['Sáng thứ Bảy, cậu ấy thường tưới cây và hoa trong vườn cùng mẹ.'],
    25: ['Cậu ấy hiếm khi xem tivi vì thích hoạt động ngoài trời.'],
    26: ['Những tác phẩm nổi tiếng nhất của ông gồm bao nhiêu bản concerto cho piano? Năm bản.', 'Những tác phẩm nổi tiếng nhất của ông có 9 bản giao hưởng, 5 bản concerto cho piano, 1 bản concerto cho vĩ cầm và 32 bản sonata cho piano.'],
    27: ['Phát biểu nào về Beethoven không đúng? Phương án nói ông qua đời ngày 26 tháng 5 năm 1827.', 'Ông sống ở Viên cho đến khi qua đời ngày 26 tháng 3 năm 1827.'],
    28: ['Ludwig van Beethoven sinh khi nào? Ngày 17 tháng 12 năm 1770.', 'Ludwig van Beethoven sinh ngày 17 tháng 12 năm 1770.'],
    29: ['Cha ông có dạy ông về âm nhạc không? Có.', 'Cha ông, Johann van Beethoven, cùng nhà soạn nhạc kiêm nhạc trưởng Christian Gottlob Neefe đã dạy ông về âm nhạc.'],
    30: ['Ông bao nhiêu tuổi khi chuyển đến Viên? Hai mươi mốt tuổi.', 'Beethoven chuyển đến Viên khi 21 tuổi. Ông sống ở đó cho đến khi qua đời ngày 26 tháng 3 năm 1827.'],
    31: ['Mình bắt đầu chơi sáo khi mười tuổi.'],
    32: ['Việt Nam có hơn 100 loại chè từ Bắc đến Nam.'],
    33: ['Cậu ấy thường đọc sách dưới ánh sáng yếu nên bị đau mắt.'],
    34: ['Bức tranh này không giống bức tranh kia. Câu viết lại diễn đạt cùng ý: Bức tranh này khác bức tranh kia.'],
    35: ['Ô tô đắt hơn xe máy. Câu viết lại giữ nguyên ý: Ô tô không rẻ bằng xe máy.'],
    36: ['Tối thứ Bảy này mình đi xem múa rối nước nhé? Cả hai cách nói đều là lời rủ.']
  },
  'grade8-hki-source-01': {
    1: [null, 'Mình sống ở một ngôi làng miền núi.'],
    2: [null, 'Một số người dân hiện sống trong nhà gạch thay vì nhà đất.'],
    3: [null, 'Nhờ có tivi, giờ đây chúng tôi biết thêm về cuộc sống bên ngoài ngôi làng.'],
    4: [null, 'Nhiều dân làng đi xe máy thay vì cưỡi ngựa hoặc đi bộ.'],
    5: [null, 'Giờ đây gần làng có một ngôi trường mới.'],
    6: [null, 'Năm nào mình cũng dành cả kỳ nghỉ hè ở cùng ông bà.'],
    7: [null, 'Mình thích nhiều điều ở đó, như không gian thoáng đãng, những ngôi làng thân thiện và các trò chơi truyền thống của trẻ em.'],
    8: [null, 'Dân làng bán những thứ họ tự làm hoặc tự trồng.'],
    9: [null, 'Vì vậy họ đi chợ mỗi ngày để mua thức ăn và những thứ cần thiết khác.'],
    10: [null, 'Họ đều đến từ cùng một làng nên hầu như ai cũng quen nhau.'],
    26: [null, 'Hãy tái chế.'],
    32: [null, 'Họ sống trong những ngôi làng lớn, đông dân, có nhiều lễ hội và chủ yếu ăn xôi.'],
    33: [null, 'Họ chủ yếu làm nông và trồng lúa trên các thửa ruộng bậc thang.'],
    34: [null, 'Người Tày chủ yếu ăn xôi. Vào dịp lễ hội, họ làm nhiều loại bánh.'],
    35: [null, 'Thông thường quần áo không có nhiều họa tiết thêu hay đồ trang trí khác.'],
    36: [null, 'Họ chủ yếu làm nông và trồng lúa trên các thửa ruộng bậc thang.'],
    37: [null, 'Tết Nguyên đán và các lễ hội giữa tháng Bảy được tổ chức linh đình nhất.']
  }
};

// One line per reviewed question. The optional second column translates its quotation.
const extra = {
  'grade6-hki-source-02': `
1|Quần thể danh thắng Tràng An nằm ở tỉnh Ninh Bình.|Địa điểm này nằm ở tỉnh Ninh Bình.
2|Hà Nội cách Tràng An khoảng 100 km. Bài nghe nêu khoảng 90 km.|Tràng An cách Hà Nội khoảng 90 km và là di sản thiên nhiên, văn hóa quan trọng của Việt Nam.
3|Tràng An là di sản thiên nhiên và văn hóa của Việt Nam.|Tràng An cách Hà Nội khoảng 90 km và là di sản thiên nhiên, văn hóa quan trọng của Việt Nam.
4|Ở Tràng An, bạn chỉ có thể tham quan chùa. Bài nghe còn nhắc đến việc đi thuyền tham quan hang động.|Ở đó, bạn có thể tham quan chùa hoặc đi thuyền đến các hang động đẹp.
5|Bạn có thể leo núi và chụp ảnh ở Tràng An.|Bạn cũng có thể leo núi, đạp xe ngắm cảnh và chụp những bức ảnh đẹp.
6|Tràng An không phải là nơi thích hợp cho khách du lịch. Người nói thực ra khuyên du khách đến đây.|Tóm lại, Tràng An là nơi khách du lịch nên đến.
7|Năm mới của người Việt được gọi là gì? Gọi là Tết.|Chúng tôi có dịp Tết.
8|Tết thường diễn ra khi nào? Tết rơi vào những thời điểm khác nhau trong các năm.|Phong: Vào những thời điểm khác nhau.
9|Người Việt chuẩn bị gì cho Tết? Họ dọn nhà và trang trí nhà bằng hoa.|Phong: Chúng tôi dọn nhà rồi trang trí bằng hoa.
10|Tết có phải dịp gia đình sum họp không? Có, đó là thời gian vui vẻ đối với mọi người.|Đó là khoảng thời gian vui vẻ của mọi người.
11|Trẻ em nhận gì vào dịp Tết? Các em nhận tiền mừng tuổi.|Phong: Ừ, và một điều vui nữa là trẻ em được nhận tiền mừng tuổi.
12|Có việc gì nên tránh làm vào dịp Tết? Nên tránh làm vỡ đồ.|Phong: Khi gặp nhau, chúng ta nên chúc mừng năm mới và không nên làm vỡ đồ.
13|Chọn từ có phần gạch chân phát âm khác. Breakfast nghĩa là bữa sáng.
14|Chọn từ có phần gạch chân phát âm khác. Furniture nghĩa là đồ nội thất.
15|Khu phố của bạn ấy rất thích hợp cho các hoạt động ngoài trời.
16|Vịnh Hạ Long là một trong bảy kỳ quan thế giới.
17|Chúng ta bị lạc rồi. Đưa mình chiếc la bàn nhé.
18|Cuối tuần này đến cửa hàng bách hóa nhé?
19|Xin lỗi, bạn chỉ giúp chúng mình đường đến rạp chiếu phim được không? Được chứ. Cứ đi thẳng rồi rẽ phải.
20|Cuộc sống ở nông thôn khá buồn tẻ. Ở đó không có nhiều việc để làm.
21|Vào dịp Tết, chúng tôi trang trí nhà bằng cây và hoa.
22|Lan cần mua một ít đồ nội thất mới cho nhà mình.
23|Ở Anh, không phải ngày nào cũng có nắng.
24|Nhìn kìa, có một bạn nữ. Mình hỏi bạn ấy nhé.
25|Lúc này chúng mình đang có khoảng thời gian tuyệt vời ở Hội An.
26|Mình đến từ Sydney, một thành phố lớn ở Úc.
27|Có nhiều tòa nhà lớn, hiện đại và nơi đó rất ồn ào.
28|Nhưng đó là một nơi rất thú vị và mình thích sống ở đó.
30|Mọi người tốt bụng và thân thiện.
31|Câu hỏi nói Chùa Cầu được xây vào thế kỷ XV. Bài đọc nêu thế kỷ XVI.|Một điểm tham quan chính ở Hội An là Chùa Cầu, được xây vào thế kỷ XVI và vẫn được bảo tồn tốt.
32|Phố cổ Hội An là Di sản văn hóa thế giới được UNESCO công nhận.|Năm 1999, UNESCO đã công nhận nơi này là Di sản văn hóa thế giới.
33|Phố cổ Hội An nằm ở đâu? Nằm bên sông Thu Bồn.|Phố cổ Hội An nằm bên sông Thu Bồn, cách Đà Nẵng 30 km về phía nam.
34|Hội An nổi tiếng về điều gì? Nơi đây nổi tiếng với các đền, chùa cổ, nhà nhỏ lợp ngói và phố hẹp.|Hội An nổi tiếng với các đền, chùa cổ, nhà nhỏ lợp ngói và phố hẹp.
35|Nhà Tấn Ký còn lưu giữ nhiều hiện vật quý không?|Du khách được khuyên đến Hội quán Quảng Đông, nơi xây năm 1855 và vẫn lưu giữ nhiều hiện vật quý.
36|Bạn không nên gây ồn trong lớp.
37|Bạn có thể chỉ chúng mình đường đến nhà Tấn Ký không?
38|Hãy rẽ theo lối thứ hai bên trái.
39|Nhà ở thành phố đắt hơn nhà ở nông thôn. Câu viết lại nói nhà ở nông thôn rẻ hơn nhà ở thành phố.
40|Việt Nam có nhiều kỳ quan thiên nhiên đẹp. Cả hai cách nói đều diễn đạt ý này.
41|Cuối tuần này mình đi dã ngoại bên bãi biển nhé?
42|Bạn nên nói lời cảm ơn với người đã giúp mình.
`,
  'grade6-hki-source-03': `
1|Người kể đang nói về ai? Về người bạn thân nhất của mình.|Bạn ấy là người bạn thân nhất của mình.
2|Câu nào mô tả Mai? Mai cao, có tóc dài thẳng và khuôn mặt tròn.|Bạn ấy có tóc dài thẳng và khuôn mặt tròn.
3|Mai thích mặc quần áo gì? Mai thích áo phông và quần bò.|Bạn ấy thường thích mặc áo phông và quần bò, không thích mặc chân váy hay váy liền.
4|Mai thuộc cung hoàng đạo nào? Cung Thiên Bình.|Mình thuộc cung Song Ngư, còn Mai thuộc cung Thiên Bình.
5|Mai có tính cách thế nào? Mai thân thiện và hay nói.|Bạn ấy rất thân thiện và hay nói.
6|Vì sao người kể thích Mai? Vì Mai là một người bạn thú vị.|Mình rất quý bạn ấy vì bạn ấy thực sự thú vị.
7|Câu hỏi nói có một khu chợ nhỏ gần nhà bạn ấy. Bài nghe nói chợ lớn.|Gần nhà mình có một khu chợ lớn.
8|Câu hỏi nói không có cửa hàng, nhà hàng và phòng trưng bày gần nhà bạn ấy. Bài nghe nói có nhiều địa điểm như vậy.|Ở đây còn có nhiều cửa hàng, nhà hàng và phòng trưng bày nghệ thuật.
9|Mọi người hay giúp đỡ và thân thiện.|Mọi người ở đây hay giúp đỡ và thân thiện.
10|Các trường học ở quá xa.|Vy: Các trường ở quá xa.
11|Câu hỏi nói không có nhà máy gần khu phố. Trong bài nghe có nhắc đến một số nhà máy.|Gần đây cũng có một số nhà máy nên không khí không trong lành lắm, còn đường phố thì ồn ào và đông đúc.
12|Câu hỏi nói không khí rất trong lành. Trong bài nghe, người nói cho biết không khí không trong lành lắm.|Gần đây cũng có một số nhà máy nên không khí không trong lành lắm, còn đường phố thì ồn ào và đông đúc.
13|Chọn từ có phần gạch chân phát âm khác. Breakfast nghĩa là bữa sáng.
14|Chọn từ có phần gạch chân phát âm khác. Toilets nghĩa là các nhà vệ sinh.
15|Sống ở thành phố có thú vị hơn sống ở nông thôn không?
16|Bạn muốn mua bao nhiêu ki-lô-gam thịt bò?
17|Trong chai không còn chút sữa nào.
18|Xin lỗi, bạn chỉ giúp chúng mình đường đến rạp chiếu phim được không? Được chứ. Cứ đi thẳng rồi rẽ phải.
19|Tràng An ở Ninh Bình là một điểm tham quan được nhiều người yêu thích ở miền Bắc Việt Nam.
21|Thư viện nằm giữa ngân hàng và bưu điện.
22|Cậu ấy rất hài hước. Cậu ấy luôn làm mình bật cười.
23|Bạn không được gây nhiều tiếng ồn trong bảo tàng.
24|Lúc này các học sinh đang đợi giáo viên trong lớp.
25|Bố bạn thường thức dậy lúc mấy giờ vào buổi sáng?
28|Có ba phòng máy tính và nhiều bảng thông minh.
31|Câu hỏi nói Chùa Cầu được xây vào thế kỷ XV. Bài đọc nêu thế kỷ XVI.
32|Phố cổ Hội An là Di sản văn hóa thế giới được UNESCO công nhận.
33|Phố cổ Hội An nằm bên sông Thu Bồn, cách Đà Nẵng 30 km về phía nam.
34|Hội An nổi tiếng với các đền, chùa cổ, nhà nhỏ lợp ngói và phố hẹp.
35|Nhà Tấn Ký còn lưu giữ nhiều hiện vật quý không?
36|Lúc này bạn đang làm bài tập về nhà à?
37|Các con đường sạch và rộng.
38|Bạn có thể chỉ mình đường đến bưu điện không?
39|Nhà mình nhỏ hơn nhà bạn. Câu viết lại nói nhà bạn lớn hơn nhà mình.
40|Các bạn ấy đến trường bằng xe đạp mỗi ngày.
41|Mình đi Vịnh Hạ Long nhé?
42|Bạn không nên dành quá nhiều thời gian xem tivi.
`,
  'grade6-hki-source-04': `
1|Mai có mái tóc dài thẳng và khuôn mặt tròn.
2|Mai thích mặc quần áo gì? Mai thích áo phông và quần bò.
3|Mai thuộc cung hoàng đạo nào? Cung Thiên Bình.
4|Vì sao người kể thích Mai? Vì Mai là một người bạn thú vị.
6|Nhân viên du lịch nói họ có lịch trình bốn ngày cho gia đình Mai.|Nhân viên du lịch: Đây là lịch trình bốn ngày dành cho gia đình bạn.
7|Họ dành một ngày ở vườn quốc gia và một ngày ở sở thú.|Chúng ta dành hai ngày khám phá thiên nhiên: một ngày ở vườn quốc gia và một ngày ở sở thú.
8|Theo nhân viên du lịch, Sentosa là điểm đến không thể bỏ qua đối với các gia đình.|Nhân viên du lịch: Sentosa là điểm đến không thể bỏ qua đối với các gia đình.
9|Tại Sentosa, họ tham quan thủy cung Sea Aquarium.|Ở đó chúng ta sẽ đến thủy cung Sea Aquarium.
10|Buổi tối họ sẽ xem chương trình trình diễn ánh sáng và âm thanh.|Nhân viên du lịch: Buổi tối chúng ta sẽ xem chương trình ánh sáng và âm thanh.
12|Chọn từ có phần gạch chân phát âm khác. Turns có thể nghĩa là rẽ hoặc quay.
13|Gành Đá Đĩa không phải do con người tạo ra. Đó là những khối đá tự nhiên.
14|Bố mình là người chu đáo. Bố quan tâm đến mọi người.
15|Trường bạn có bao nhiêu câu lạc bộ?
16|Tìm lỗi sai. Những quyển sách nằm trên bàn. Chủ ngữ số nhiều “The books” cần “are”.
17|Khu phố của mình ồn ào hơn khu phố của bạn.
18|Rẽ theo lối thứ hai bên trái. Phòng tập ở bên phải bạn.
19|An: Đi sở thú nhé? Ba: Ý hay đấy!
20|Biển này có nghĩa gì? Cấm rẽ phải.
21|Nơi đó nằm ở Kiên Giang.
22|Phú Quốc có sân bay quốc tế nên việc đi lại đến đó rất thuận tiện.
23|Du khách có thể tham quan các làng chài, vườn quốc gia, chùa và đền.
24|Họ cũng thích ăn hải sản ở đây.
25|Bạn có thể mua những món đồ thú vị tại các chợ trên đảo.
26|Đoạn văn nói về cuộc sống trong khu phố.|Peter sống ở một khu phố mới tại Scotland.
27|Công viên ở khu phố của Peter có một sân rộng và một sân chơi.|Ở đó có một sân chơi nhỏ cho trẻ em và một sân rộng.
28|Peter có thể đi bộ đến trường trong mười phút.|Cậu ấy có thể đi bộ đến đó trong mười phút.
29|Tất cả hàng xóm của Peter đều tốt bụng và hay giúp đỡ.|Tất cả hàng xóm của cậu ấy đều tốt bụng và hay giúp đỡ.
30|Từ near trong bài có nghĩa gần nhất với close to: ở gần.|Trường của cậu ấy ở gần nhà.
31|Ông Nam cao và gầy.
32|Sắp xếp đoạn hội thoại hỏi về ngoại hình. Người anh/em trai được mô tả là cao, khá thân thiện, có tóc nâu ngắn và mắt xanh.
33|Lan có một chị/em gái tên Hoa. Nói cách khác, Hoa là chị/em gái của Lan.
34|Phòng ăn có một chiếc bàn lớn và bốn chiếc ghế.
35|Chiều nay mình chơi cầu lông nhé?
`,
  'grade7-hki-source-11': `
1|Liam rảnh lúc mấy giờ Chủ nhật? Sau bốn giờ chiều.|À, mình có buổi họp ở câu lạc bộ kịch từ tám giờ sáng đến bốn giờ chiều.
2|Liam mong xem điều gì ở buổi múa rối nước? Cách nghệ nhân điều khiển rối trên mặt nước.|Mình rất muốn xem các nghệ nhân điều khiển cho những con rối di chuyển uyển chuyển trên mặt nước.
3|Buổi múa rối nước kể chuyện gì? Một truyện dân gian Việt Nam.|Thực ra vở diễn nói về một truyện dân gian Việt Nam tên là Thằng Bờm.
4|Châu và Liam đến nhà hát Thăng Long bằng gì? Bằng ô tô.|Nếu bạn không biết nhà hát ở đâu, bố mình có thể lái xe đưa chúng ta đến đó.
5|Châu và Liam sẽ ăn gì trước buổi diễn? Phở bò.|Nhưng mình rất muốn ăn phở bò. Có một quán nhỏ gần nhà hát bán phở bò rất ngon.
6|Trang là thành viên câu lạc bộ Go Green.|Trang: Mình là thành viên của câu lạc bộ tên là Go Green.
7|Câu lạc bộ của Trang dọn đường vào chiều thứ Bảy.|Trang: Các thành viên của chúng mình dọn đường vào chiều thứ Bảy.
8|Họ thu gom và tái chế giấy, lon và thủy tinh.|Chúng mình cũng khuyến khích các bạn trong lớp tái chế thủy tinh, lon và giấy.
9|Câu lạc bộ của Phong trồng rau tươi trong vườn trường để có những bữa ăn lành mạnh cho học sinh.|Sau giờ học, chúng mình trồng rau trong vườn trường.
10|Căng tin dùng số rau đó cho bữa trưa của học sinh.|Căng tin trường dùng rau đó cho bữa trưa của chúng mình.
11|Chọn từ có phần gạch chân phát âm khác. Visit nghĩa là thăm hoặc ghé thăm.
12|Chọn từ có trọng âm khác. Tutor nghĩa là gia sư.
13|Mona Lisa là bức chân dung của họa sĩ người Ý Leonardo da Vinci.
14|Cặp của bạn có cùng màu với cặp của mình.
15|Ở Việt Nam, đàn bầu là một nhạc cụ truyền thống.
16|Trịnh Công Sơn là một trong những nhạc sĩ lớn của Việt Nam.
17|Bạn mình muốn nướng bánh cho mười người. Bạn cho bạn ấy biết cần bao nhiêu đường để làm nước xốt được không?
18|Bạn có muốn mình tắt máy tính giúp không? Không, cảm ơn. Mình tự làm được.
19|Tìm lỗi sai. Lúc này có một số trẻ em đang đá bóng trong công viên. Dùng “some” trong câu khẳng định này.
20|Biển này có nghĩa gì? Phía trước có vạch qua đường dành cho người đi bộ.
21|Trước đây ở Luân Đôn thường thấy các họa sĩ vẽ tranh trên vỉa hè bằng phấn.
22|Giờ đây chỉ còn vài người làm việc đó.
23|Một trong những trò họa sĩ thích là vẽ tờ năm bảng.
24|Họ vẽ tờ tiền rồi quan sát mọi người tìm cách nhặt nó lên.
25|Cảnh sát thường đối xử tử tế với các họa sĩ vẽ trên vỉa hè.
26|Chủ đề chính của bài là gì? Trường công của người viết và những thành tích của trường.|Trường có tên là Moon Public School.
27|Trường Moon Public School mở cửa vào năm nào? Năm 1987.|Trường được mở vào năm 1987.
28|Modern ở đây gần nghĩa với new: hiện đại, mới.|Trường hiện đại, có nhiều cơ sở vật chất như phòng tập, thư viện, căng tin và sân chơi đẹp.
29|It trong câu trích dẫn chỉ gì? Chỉ ngôi trường.|Nơi đó giúp mình phát triển trong nhiều lĩnh vực của cuộc sống.
30|Đội bóng rổ của trường xếp thứ mấy năm nay? Vị trí thứ hai.|Năm nay, chúng mình vẫn giữ vị trí thứ hai.
31|Bạn thích âm nhạc hay hội họa hơn?
32|Cậu ấy rất thích chơi piano lúc rảnh.
33|Sắp xếp hội thoại mua hàng. Khách muốn mua một ki-lô-gam thịt lợn. Người bán báo tổng tiền là năm trăm nghìn đồng.
34|Bức vẽ của mình không giống bức của bạn. Nói cách khác, hai bức vẽ khác nhau.
35|Nhạc hip hop sôi động hơn nhạc jazz. Nói cách khác, nhạc jazz không sôi động bằng hip hop.
36|Một chai trà sữa giá bao nhiêu?
`,
  'grade7-hki-source-02': `
1|Nghệ thuật vẽ tranh đường phố bắt đầu vào thế kỷ XVI.
2|Nhiều người đến các sự kiện vẽ tranh đường phố để thưởng thức.|Các sự kiện này thu hút nhiều người đến thưởng thức và tham gia.
3|Tại một sự kiện vẽ tranh đường phố, bạn có thể tự mình trở thành họa sĩ.
4|Lễ hội vẽ tranh đường phố Lake Worth là một trong những sự kiện lớn nhất ở Hoa Kỳ.
5|Lễ hội vẽ tranh đường phố Lake Worth diễn ra vào tháng Hai hằng năm.
6|Khoảng 600 họa sĩ tham gia lễ hội.
7|Người dân ở khu vực của Minh thường ăn ba bữa mỗi ngày.|Người ở khu mình thường ăn ba bữa một ngày: bữa sáng, bữa trưa và bữa tối.
8|Câu hỏi nói tất cả đều ăn trưa ở nhà. Người nói nêu phần lớn.|Phần lớn chúng mình ăn trưa ở nhà.
9|Câu hỏi nói bữa trưa là bữa chính. Người nói nêu bữa tối.|Bữa tối là bữa chính trong ngày.
10|Câu hỏi nói bữa tối thường bắt đầu lúc khoảng 7 giờ 15. Bài nghe nêu khoảng 7 giờ 30.|Bữa đó thường bắt đầu vào khoảng 7 giờ 30 tối.
11|Sau bữa tối họ thường ăn trái cây và uống trà xanh.|Sau đó chúng mình ăn một ít trái cây và uống trà xanh.
12|Minh thấy đồ ăn ở khu mình ngon.|Đồ ăn rất tốt cho sức khỏe và ngon miệng.
13|Chọn từ có phần gạch chân phát âm khác. Machine nghĩa là máy móc.
14|Chọn từ có trọng âm khác. Pancake nghĩa là bánh kếp.
15|Âm nhạc truyền thống Việt Nam khác với âm nhạc truyền thống phương Tây.
16|Cha mẹ thường đợi con ở cổng trường.
17|Các học sinh đã nhặt hết rác trên đường.
18|Mozart là một trong những nhà soạn nhạc cổ điển nổi tiếng nhất.
19|Tắt tivi đi. Chương trình chán quá.
20|Xin lỗi, bạn chỉ mình đường đến cửa hàng thực phẩm được không?
21|Bố cậu ấy có một giá sách lớn vì rất thích sưu tầm sách cũ.
22|Tìm lỗi sai. Nhạc pop không giống nhạc rock and roll. Dùng “not the same as” để giữ cấu trúc của câu.
23|Anh/em trai bạn có thích làm mô hình ô tô không? Động từ cần điền là “making”.
24|Mình thường dậy lúc sáu giờ sáng vì bắt đầu học lúc bảy giờ.
25|Hôm qua chúng mình đã nghe một bài giảng thú vị về nghệ thuật hiện đại.
26|Sau giờ học, Mark thường cưỡi ngựa đến câu lạc bộ cưỡi ngựa gần nhà.
27|Cậu ấy cũng rất thích chơi nhạc.
28|Cậu ấy đi tập hát hợp xướng hai lần mỗi tuần, vào tối thứ Tư và tối thứ Bảy.
29|Sáng thứ Bảy, cậu ấy thường tưới cây và hoa trong vườn cùng mẹ.
30|Cậu ấy hiếm khi xem tivi vì thích hoạt động ngoài trời.
31|Trường của Josh có bao nhiêu học sinh? Hơn tám trăm học sinh.
32|Trường có cơ sở vật chất hiện đại không? Có.
33|Josh hy vọng sau này trở thành ai? Một nhà khoa học.|Cậu ấy cố gắng hết sức ở môn này vì hy vọng sau này sẽ trở thành một nhà khoa học.
34|Josh đặc biệt thích môn nào? Môn khoa học.|Josh rất hứng thú với môn khoa học.
35|There trong bài chỉ nơi nào? Trong phòng máy tính.
36|Thành phố của chúng mình có rất nhiều ô tô.
37|Năm ngoái bạn xem bao nhiêu bộ phim?
38|Bạn thích âm nhạc hay hội họa hơn?
39|Nhạc hip hop sôi động hơn nhạc jazz. Nói cách khác, nhạc jazz không sôi động bằng hip hop.
40|Buổi hòa nhạc năm nay giống buổi hòa nhạc năm ngoái.
41|Làm bánh là sở thích của Jane. Nói cách khác, Jane thích làm bánh.
42|Hôm qua trời mưa to nên các bạn ấy không đến trường đúng giờ.
`
};


Object.assign(extra, {
  'grade6-hki-source-05': `
1|Vy sống ở vùng ngoại ô Thành phố Hồ Chí Minh.
2|Gần nhà Vy có một khu chợ lớn.
4|Vy không thích điều gì ở khu mình sống? Các trường học quá xa.
5|Trong khu phố cũng có một số nhà máy nên không khí không trong lành lắm và đường phố thì ồn ào.
6|Mira đang có khoảng thời gian vui vẻ ở Nha Trang cùng bố mẹ.
7|Chúng mình có thể tham gia nhiều hoạt động thú vị ở công viên nước.
8|Thời tiết rất đẹp từ tháng Năm đến tháng Mười Một.
9|Mọi người ở đây thân thiện hơn và hải sản ngon hơn ở các nơi khác.
10|Cô ấy không thích những tòa nhà cao và đường phố đông đúc, nhộn nhịp.
11|Chọn từ có phần gạch chân phát âm khác. School nghĩa là trường học.
12|Chọn từ có phần gạch chân phát âm khác. Clothes nghĩa là quần áo.
13|Nhà mình lớn hơn nhà Nam.
14|Mai thường giúp bố mẹ làm việc nhà. Bạn ấy rất hay giúp đỡ.
15|Tràng An ở Ninh Bình là một điểm du lịch nổi tiếng tại Việt Nam.
16|Vào đêm giao thừa, mọi người thường xem pháo hoa.
17|Bạn không nên ăn quá nhiều đồ ngọt vì có hại cho răng.
18|Huế nổi tiếng với các đền và chùa đẹp.
21|Phòng khách rất gọn gàng.
22|Có một chiếc giường, một cái bàn và một ngọn đèn trên bàn.
23|Mẹ mình trồng nhiều hoa trong đó.
24|Sau nhà có một khoảng sân lớn, nơi bố mình đôi khi chơi cầu lông với các bạn.
25|Mình rất yêu ngôi nhà vì nó tiện nghi và yên bình.
26|Phố cổ Hội An nằm ở tỉnh Quảng Nam theo bài đọc.
27|Phố cổ nổi tiếng với những ngôi nhà cũ sơn vàng, phố hẹp và đèn lồng nhiều màu sắc.
28|Du khách thích đi bộ dọc các con phố, chụp ảnh và mua quà lưu niệm.
29|Vì sao phố cổ trở nên đẹp hơn? Vì hàng trăm chiếc đèn lồng thắp sáng dòng sông.
31|Trường mình không cách nhà xa lắm.
33|Hà Nội có nhiều tòa nhà hiện đại.
34|Nhà mình nhỏ hơn nhà bạn. Câu viết lại nói nhà bạn lớn hơn nhà mình.
35|Nam đi bộ đến trường mỗi sáng.
`,
  'grade6-hki-source-06': `
1|Trường của Nam như thế nào? Trường mới và rộng.
2|Trường mới của Nam có bao nhiêu phòng học? Có 58 phòng học.
3|Nam thích nhất điều gì ở căn hộ mới? Ban công và cảnh nhìn từ đó.
4|Nam đến trường bằng cách nào? Bạn ấy đi bộ đến trường.
5|Nam đi học cùng ai? Bạn cùng lớp.
6|Vy sống ở vùng ngoại ô Thành phố Hồ Chí Minh.
7|Gần nhà Vy có nhiều cửa hàng, nhà hàng và phòng trưng bày nghệ thuật.
9|Các trường học ở quá xa.
10|Câu hỏi nói không có nhà máy gần khu phố. Trong bài nghe có nhắc đến một số nhà máy.
11|Chọn từ có phần gạch chân phát âm khác. Breakfast nghĩa là bữa sáng.
12|Chọn từ có phần gạch chân phát âm khác. Toilets nghĩa là các nhà vệ sinh.
13|Vào dịp Tết, người ta ăn những món truyền thống như bánh chưng.
14|Theo nội quy, học sinh không được dùng điện thoại di động trong lớp.
15|Vào giờ ra chơi, chúng mình thường chơi nhiều trò ở sân trường.
16|Cái thước này dài hơn cái kia.
17|Bạn mình rất tốt bụng và quan tâm đến người khác.
18|Mình muốn uống một ít cà phê vào bữa sáng.
19|Thứ Hai chúng mình không học mỹ thuật, nhưng lúc này chúng mình đang vẽ ở vườn trường.
20|Xin lỗi, bạn chỉ đường đến trạm xe buýt được không? Được chứ. Đi thẳng rồi rẽ phải.
21|Bà sống cùng gia đình mình.
22|Bà từng dạy toán ở một trường trung học.
23|Bà thích dậy sớm và tưới hoa trong vườn.
24|Bà thường giúp mình làm bài tập về nhà.
25|Bà cũng lắng nghe mình mỗi khi mình buồn.
26|Mỗi mùa hè ở Pilton, Somerset, có sự kiện gì? Có một lễ hội nhạc pop.
27|Du khách vứt lon và giấy trên đường phố.
28|Lễ hội nhạc pop hằng năm kéo dài bao lâu? Ba hoặc bốn ngày.
29|Thời gian còn lại trong năm, Pilton như thế nào? Đó là một ngôi làng yên tĩnh.
30|Dân làng chỉ muốn tiếp tục sống bình thường như mọi khi.
32|Bạn có thể chỉ mình đường đến bưu điện không?
33|Nhà mình nhỏ hơn nhà bạn. Câu viết lại nói nhà bạn lớn hơn nhà mình.
34|Các bạn ấy đến trường bằng xe đạp mỗi ngày.
35|Mình đi Vịnh Hạ Long nhé?
36|Bạn không nên dành quá nhiều thời gian xem tivi.
`,
  'grade7-hki-source-03': `
2|Câu hỏi nói phần lớn người dân ăn trưa tại nơi làm việc, nhưng bài nghe cho biết phần lớn ăn ở nhà.
3|Bữa tối thường bắt đầu vào khoảng 7 giờ 30 tối.
4|Câu hỏi nói họ không bao giờ kể chuyện hằng ngày lúc ăn tối. Trong bài, họ có trò chuyện về những việc ấy.
5|Sau bữa tối, họ ăn một ít trái cây và uống trà xanh.
6|Âm nhạc truyền thống châu Phi thể hiện điều gì? Tình cảm của người dân ở đó.
7|Âm nhạc sôi động khiến người ta muốn nhảy múa và vui chơi.
8|Âm nhạc của mỗi cộng đồng châu Phi có nét riêng.
9|Trong thời hiện đại, âm nhạc châu Phi kết hợp nét truyền thống với những yếu tố của âm nhạc Mỹ.
10|Nhạc cụ nào không được nhắc đến trong đoạn nói về âm nhạc châu Phi từ thập niên 1960? Đàn vĩ cầm.
11|Chọn từ có phần gạch chân phát âm khác. Question nghĩa là câu hỏi.
12|Chọn từ có phần gạch chân phát âm khác. Cleaned nghĩa là đã lau dọn.
13|Chúng mình không còn chút bánh mì nào cho bữa sáng.
14|Bạn cần bao nhiêu lon nước chanh?
15|Mozart là một trong những nhà soạn nhạc cổ điển nổi tiếng nhất.
16|Tắt tivi đi. Chương trình chán quá.
17|Xin lỗi, bạn chỉ mình đường đến cửa hàng thực phẩm được không?
18|Ở Việt Nam, đàn bầu là một nhạc cụ truyền thống.
19|Chúng mình không cười nổi trước câu chuyện đùa của cậu ấy. Nó không vui bằng những câu trước đây.
20|Biển này có nghĩa gì? Bạn không được chụp ảnh ở đây.
21|Có nhiều lý do khiến việc có một sở thích trở nên quan trọng.
22|Trước hết, sở thích có thể giúp bạn giảm mệt mỏi.
23|Vì do bạn tự chọn, hoạt động đó sẽ đem lại niềm vui và giúp bạn thư giãn.
24|Thứ hai, một số sở thích còn có thể mang lại lợi ích tài chính.
25|Nếu thích sưu tầm tem, bạn có thể tham gia câu lạc bộ để chia sẻ bộ sưu tập với những người khác.
26|Câu hỏi nói ở Anh bệnh tim không gây nhiều ca tử vong hơn các bệnh khác. Đọc lại câu mở đầu để đối chiếu.
27|Ăn hơn sáu gam muối mỗi ngày không tốt cho sức khỏe.
28|Mỗi giờ ở Anh có bao nhiêu người lớn tử vong do bệnh tim? Hai mươi người.
29|Họ nên ăn nhiều gì hơn? Trái cây và rau.
30|Người mắc bệnh tim có cần tăng cân không? Không.
31|Người Nhật làm việc chăm chỉ và tập thể dục thường xuyên.
32|Một bát phở bò giá bao nhiêu?
33|Mình nghĩ nhạc cổ điển không sôi động bằng rock and roll.
34|Bạn năng động và anh/em trai bạn cũng vậy. Cả hai đều năng động.
35|Một chai trà sữa giá bao nhiêu?
36|Nhà mình khác nhà cô ấy. Nói cách khác, hai ngôi nhà không giống nhau.
`,
  'grade7-hki-source-04': `
1|Lan thường dậy lúc năm giờ rưỡi sáng.
2|Tom thường dậy muộn vì hay thức khuya xem phim.
3|Lan cho rằng sở thích của Tom giúp họ tìm hiểu thêm về các nền văn hóa khác nhau.
4|Để thấy khỏe hơn, Tom cần thay đổi lối sống và vận động nhiều hơn.
5|Lan cho rằng giữ cơ thể khỏe mạnh giúp mình học tốt hơn.
6|Người dân ở khu người nói sống thường ăn ba bữa một ngày.
7|Bữa trưa thường bắt đầu lúc mười một giờ rưỡi.
8|Bữa tối là bữa ăn kéo dài nhất trong ngày.
9|Bữa tối của người dân trong khu thường có cơm, rau tươi và hải sản hoặc thịt.
10|Người nói thấy đồ ăn ở khu mình rất ngon.
11|Chọn từ có phần gạch chân phát âm khác. Tutored nghĩa là đã dạy kèm.
12|Chọn từ có trọng âm khác. Pancake nghĩa là bánh kếp.
13|Múa rối nước bắt nguồn từ các làng ở đồng bằng sông Hồng vào thế kỷ XI.
14|Mozart là một trong những nhà soạn nhạc cổ điển nổi tiếng nhất.
15|Bạn có muốn uống một ít nước táo không?
16|Mỗi tháng bạn cần bao nhiêu đường?
17|Tắt tivi đi. Chương trình chán quá.
18|Tìm lỗi sai. Vẽ tranh không giống chụp ảnh. Trong cấu trúc này, dùng “not the same as”.
19|Minh nói mình có vài nốt mụn trên mặt. Mẹ khuyên Minh rửa mặt thường xuyên.
20|Biển này có nghĩa gì? Bạn không được làm bẩn trường.
21|Đó là việc mình thích và giúp mình thư giãn vào cuối ngày.
22|Khi lên mạng, mình thường khám phá những nghệ sĩ và phong cách âm nhạc mới.
23|Gần đây mình nghe nhiều nhạc rock và còn nghe nhạc của một ban nhạc.
24|Nếu có dịp, mình rất muốn xem buổi biểu diễn trực tiếp khi ban nhạc yêu thích đến thành phố.
25|Chỗ trống cần từ chuyển ý “Tuy nhiên”, báo hiệu sự tương phản với dự định đi xem biểu diễn.
26|Trường của Phong tổ chức các hoạt động tình nguyện khi nào? Vào mùa hè.
27|Trường có bắt đầu chương trình bốn năm trước không? Không.
28|Mỗi học sinh có thể tham gia bao nhiêu hoạt động? Một hoặc hai.
29|Tutor gần nghĩa với teach: dạy hoặc kèm học.
30|Đoạn văn nói về các hoạt động tình nguyện ở trường của Phong.
31|Mình cần một ít đường để làm bánh.
32|Bạn thích âm nhạc hay hội họa hơn?
33|Tối qua phim dài và chán nên Minh đi ngủ sớm.
34|Ăn thêm đồ ăn vặt không tốt. Bạn không nên ăn thêm đồ ăn vặt.
35|Jane thích sưu tầm và thử các công thức nấu ăn từ các nước khác.
36|Mình nghĩ nhạc rock phổ biến hơn nhạc jazz. Câu viết lại nói nhạc jazz không phổ biến bằng rock.
`
});

for (const [exam, rows] of Object.entries({...extra,...remaining6,...remaining7})) {
  bilingual[exam] = Object.fromEntries(rows.trim().split('\n').map(line => {
    const [id, translation, evidence] = line.split('|');
    return [id, [translation, evidence]];
  }));
}
