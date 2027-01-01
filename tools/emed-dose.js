// Reviewed adult scenarios. One regimen per indication and per explicit CrCl interval.
// Each interval is independent. No interpolation, rounding to an interval, or default dose.
const doseLinks={
 "0": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=12714f80-d6e5-4453-b66c-62f57c16ddfc",
 "1": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=be5f8ca6-7232-423a-a2d5-cccb7abe7921",
 "2": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5b050245-aa03-4e28-e063-6394a90aeabc",
 "3": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=155c7ec0-5862-404f-b1d0-f278f8a8bbda",
 "4": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d9c2803f-dc9c-4b19-b4a3-8303bc8c15fd",
 "5": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=70ac1d90-eff3-4f0b-9f46-5846c571b32f",
 "6": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6e70e63b-bfd5-478d-a8ee-8ba22c9efabd",
 "7": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=339778ee-0b6f-6d81-e063-6394a90a2d32",
 "8": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3146e367-8438-4141-9368-95ce6f59c724",
 "9": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8db6bd91-2106-4bfd-8cc8-38aaf1e18d17",
 "10": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=61822dc2-682b-4706-e063-6294a90ab103",
 "11": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f694c617-3383-416c-91b6-b94fda371204",
 "12": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a064c4a7-25ec-4a2c-afc2-703491a4a38b",
 "13": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=888dc7f9-ad9c-4c00-8d50-8ddfd9bd27c0",
 "14": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=06bd4afb-4a45-294c-e063-6394a90a7ab1",
 "15": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=96f3fc1e-84f4-4e9b-91ac-19a1692f227a",
 "16": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6169e56c-10fb-448d-ab0f-14e54fcf2817",
 "17": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4f40d5fa-ebcc-516c-e054-00144ff8d46c",
 "18": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a88d9010-55fb-4a02-baff-042cd27688ea",
 "19": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3bad23a6-09a6-4194-9182-093ed61bc71c",
 "20": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=be32f468-738b-40df-a425-591e12f65159",
 "21": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=792814f5-aad0-45f9-84b5-02ca3cf0e9f4",
 "22": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=19307ff0-71de-477b-965d-ea243e5ede3a",
 "23": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=44fa506b-90ac-42de-831b-5f3f1a500fc0",
 "24": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=36bca22f-49ea-42ce-926b-035c42eb6038",
 "25": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1cc09039-dcd6-4721-abd4-411535ccf442",
 "26": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d91a8d13-99a0-4d87-88dc-71cbd37922b4",
 "27": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1ab5ae3e-e303-4499-4c89-472d7cc1e46c",
 "28": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c8591c2a-92ef-4432-b19a-bb46063047ee",
 "29": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8412398b-c696-4f12-ba3a-da74dc8dadaf",
 "30": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=fd826e47-1b77-4ffd-bb22-fda3379903b0",
 "31": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5c2a9116-d6e4-429e-88bb-bb6bfedac2f0",
 "32": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d6c3df37-8481-46c2-8048-199bad37c933",
 "33": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=993151ed-cea7-49a7-a967-fac3e9b3c85f",
 "34": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f59d0c04-9c66-4d53-a0e1-cb55570deb62",
 "35": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0a145288-733a-4966-b7ae-dc96eb103d8c",
 "36": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=48d96608-d3da-b512-e063-6294a90a07d5",
 "37": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d4500795-3b07-4a7d-b432-73cafbb3dbc6",
 "38": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8351aa37-552d-471d-b293-c564dcb6ec29",
 "39": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f41d8abd-7792-4918-1b93-bd83ea01955e"
}
const doseRules={}
const iv='Truyền tĩnh mạch',po='Uống'
function course(id,source,indication,route,bands,action){
 ;(doseRules[id]??=[]).push({source,indication,route,action,
  bands:bands.split('|').map(pair=>{const [range,dose]=pair.split(':');return {range,dose}})})
}
const prima='Liều ghi theo imipenem, kèm lượng cilastatin bằng nhau. Tổng imipenem không vượt 4 g/ngày. Không dùng lịch này cho viêm màng não, hồi sức, ECMO hoặc tăng thanh thải thận.'
course(55,39,'eMed · Nhiễm khuẩn thông thường hoặc nặng do vi khuẩn nhạy cảm',iv,'≥60:500 mg mỗi 6 giờ|30–59:500 mg mỗi 8 giờ|15–29:500 mg mỗi 12 giờ',prima)
course(55,39,'PRIMAXIN IV · Vi khuẩn nhạy, phác đồ nền 500 mg mỗi 6 giờ',iv,'≥90:500 mg mỗi 6 giờ|60–<90:400 mg mỗi 6 giờ|30–<60:300 mg mỗi 6 giờ|15–<30:200 mg mỗi 6 giờ',prima)
course(55,39,'PRIMAXIN IV · Vi khuẩn nhạy, phác đồ nền 1 g mỗi 8 giờ',iv,'≥90:1 g mỗi 8 giờ|60–<90:500 mg mỗi 6 giờ|30–<60:500 mg mỗi 8 giờ|15–<30:500 mg mỗi 12 giờ',prima)
course(55,39,'PRIMAXIN IV · Vi khuẩn nhạy trung gian theo nhãn Hoa Kỳ',iv,'≥90:1 g mỗi 6 giờ|60–<90:750 mg mỗi 8 giờ|30–<60:500 mg mỗi 6 giờ|15–<30:500 mg mỗi 12 giờ',prima)
course(55,39,'eMed · Nhiễm nặng do vi khuẩn ít nhạy cảm, đã chọn lịch nền 1 g mỗi 8 giờ',iv,'≥60:1 g mỗi 8 giờ|30–59:500 mg mỗi 8 giờ|15–29:500 mg mỗi 12 giờ',prima+' Xác nhận độ nhạy và phác đồ với chuyên khoa nhiễm.')
course(66,0,'Nhiễm khuẩn ổ bụng phức tạp · truyền ngắn',iv+' trong 15–30 phút','>50:1 g mỗi 8 giờ|26–50:1 g mỗi 12 giờ|10–25:500 mg mỗi 12 giờ|<10:500 mg mỗi 24 giờ','Ảnh eMed còn nêu truyền kéo dài. Lịch này theo cách truyền ngắn trên nhãn. Đánh giá kiểm soát ổ nhiễm và xem lại liều khi thận hồi phục.')
course(66,'u','Viêm màng não · phác đồ người lớn UCSF',iv+' ngắn theo quy trình cơ sở','>50:2 g mỗi 8 giờ|26–50:2 g mỗi 12 giờ|10–25:1 g mỗi 12 giờ|<10:1 g mỗi 24 giờ','Chỉ dùng trong phác đồ chuyên khoa cho tác nhân phù hợp. Không lấy liều ổ bụng cho nhiễm hệ thần kinh trung ương.')
course(46,2,'Nhiễm tiết niệu phức tạp do chủng nhạy, không nguy kịch',iv+' trong 30 phút','>30:1 g mỗi 24 giờ|≤30:500 mg mỗi 24 giờ','Dựa trên bảng CrCl eMed. Nhãn Hoa Kỳ ghi ngưỡng chuẩn hóa theo diện tích cơ thể. Xác minh đơn vị trước khi áp dụng, nhất là ở thể trạng bất thường. Không chọn nếu nghi Pseudomonas.')
course(54,20,'RECARBRIO · Nhiễm tiết niệu phức tạp, ít lựa chọn thay thế',iv+' trong 30 phút','≥90:1,25 g mỗi 6 giờ|60–89:1 g mỗi 6 giờ|30–59:750 mg mỗi 6 giờ|15–29:500 mg mỗi 6 giờ','Tổng liều imipenem, cilastatin và relebactam theo tỷ lệ 2:2:1. Không dùng bảng hai thành phần. Kiểm tra lại CrCl khi chức năng thận thay đổi.')
course(79,9,'ZOSYN · Nhiễm ổ bụng, truyền ngắn, không phải viêm phổi bệnh viện',iv+' trong 30 phút','>40:3,375 g mỗi 6 giờ|20–40:2,25 g mỗi 6 giờ|<20:2,25 g mỗi 8 giờ','Tính tổng piperacillin và tazobactam. Không áp dụng khoảng cách này cho truyền kéo dài. Kiểm tra kali và tải natri nếu hạn chế muối.')
course(7,3,'Ampicillin/sulbactam 2:1 · Nhiễm ổ bụng do chủng nhạy',iv+' trong 15–30 phút','≥30:3 g mỗi 6 giờ|15–29:3 g mỗi 12 giờ|5–14:3 g mỗi 24 giờ','Mỗi liều gồm 2 g ampicillin và 1 g sulbactam. Không vượt 4 g sulbactam/ngày trong lịch này. Không áp dụng cho ampicillin đơn chất.')
course(6,'u','Amoxicillin đơn · Nhiễm tiết niệu có triệu chứng do Enterococcus nhạy',po,'>30:500 mg mỗi 8 giờ|10–29:500 mg mỗi 12 giờ|<10:500 mg mỗi 24 giờ','Xác nhận kháng sinh đồ và khả năng uống. Chỉ dùng khi có chỉ định điều trị. Không áp dụng cho viên phối hợp.')
course(6,'u','Amoxicillin/clavulanat · Phác đồ uống chuẩn UCSF',po+' lúc bắt đầu bữa ăn','>30:875/125 mg mỗi 12 giờ|10–29:500/125 mg mỗi 12 giờ|<10:500/125 mg mỗi 24 giờ','Hai số lần lượt là amoxicillin và clavulanat. Không thay bằng hai viên 250/125 mg. Không dùng lịch này cho nhiễm khuẩn huyết.')
course(12,16,'Viêm phổi cộng đồng nhẹ · khi đã chọn azithromycin uống',po,'≥10:500 mg ngày 1, sau đó 250 mg mỗi 24 giờ từ ngày 2 đến ngày 5','Lịch 5 ngày theo nhãn, không suy từ dòng liều chung. Kiểm tra nguy cơ QT dài và tính nhạy của tác nhân trước khi dùng đơn trị.')
course(18,'u','Gram dương nhạy, nhẹ đến trung bình · không phải dự phòng',iv,'≥35:1 g mỗi 8 giờ|11–29:1 g mỗi 12 giờ|<10:1 g mỗi 24 giờ','Chỉ hiện các khoảng cùng liều giữa eMed và UCSF. Nếu nhiễm sâu hoặc có vi khuẩn trong máu, phải chọn phác đồ khác.')
course(19,21,'Viêm phổi cộng đồng do chủng nhạy · đã chọn cefdinir',po,'>30:300 mg mỗi 12 giờ|<30:300 mg mỗi 24 giờ','Nhãn ghi liệu trình 10 ngày. Tách sắt và thuốc kháng acid chứa nhôm hoặc magnesi ít nhất 2 giờ.')
course(20,1,'Nhiễm tiết niệu nặng · phác đồ nền 2 g mỗi 12 giờ',iv+' trong khoảng 30 phút','>60:2 g mỗi 12 giờ|30–60:2 g mỗi 24 giờ|11–29:1 g mỗi 24 giờ|<11:500 mg mỗi 24 giờ','Liều duy trì. Theo nhãn, liều đầu như khi chức năng thận bình thường nếu không lọc máu. Không dùng lịch này cho Pseudomonas. Nếu xuất hiện giật cơ hoặc thay đổi ý thức, ngừng thuốc khi nghi độc thần kinh và đánh giá khẩn.')
course(20,1,'Sốt giảm bạch cầu trung tính · phác đồ nền 2 g mỗi 8 giờ',iv+' trong khoảng 30 phút','>60:2 g mỗi 8 giờ|30–60:2 g mỗi 12 giờ|11–29:2 g mỗi 24 giờ|<11:1 g mỗi 24 giờ','Liều duy trì sau liều đầu 2 g. Xác định nguy cơ nhiễm khuẩn kháng thuốc và nhu cầu phối hợp. Đánh giá lại ngay nếu có lú lẫn hay co giật.')
course(27,4,'AVYCAZ · Nhiễm tiết niệu phức tạp do vi khuẩn nhạy',iv+' trong 2 giờ theo nhãn','>50:2,5 g mỗi 8 giờ|31–50:1,25 g mỗi 8 giờ|16–30:0,94 g mỗi 12 giờ|6–15:0,94 g mỗi 24 giờ|≤5:0,94 g mỗi 48 giờ','Liều là tổng ceftazidim và avibactam. Kiểm tra CrCl ít nhất hằng ngày nếu thay đổi chức năng thận. Liều 0,94 g gồm 0,75 g và khoảng 0,19 g.')
course(28,'u','Ceftazidim đơn · Nhiễm nặng, truyền ngắn theo UCSF',iv,'>50:2 g mỗi 8 giờ|31–50:2 g mỗi 12 giờ|15–30:2 g mỗi 24 giờ|<15:1 g mỗi 24 giờ','Kiểm tra chỉ định và độ nhạy, đặc biệt nếu nghi AmpC. Không áp dụng cho truyền liên tục hoặc phối hợp avibactam.')
for(const [reason,doses] of [['Nhiễm tiết niệu phức tạp','>50:1,5 g mỗi 8 giờ|30–50:750 mg mỗi 8 giờ|15–29:375 mg mỗi 8 giờ'],['Viêm phổi bệnh viện hoặc liên quan thở máy','>50:3 g mỗi 8 giờ|30–50:1,5 g mỗi 8 giờ|15–29:750 mg mỗi 8 giờ']])course(29,5,'ZERBAXA · '+reason,iv+' trong 1 giờ theo nhãn',doses,'Tổng hai hoạt chất với tỷ lệ 2:1. Theo dõi CrCl khi thận hồi phục để tránh thiếu liều. Không dùng lịch tiết niệu cho viêm phổi.')
course(30,'u','Nhiễm tiết niệu · không kèm nhiễm khuẩn huyết',iv+' trong 30 phút','>0:1 g mỗi 24 giờ','Suy thận đơn thuần thường không cần đổi lịch. Nếu béo phì hoặc bệnh nặng, cần đánh giá liều riêng. Không pha chung dịch chứa calci.')
course(30,'u','Viêm màng não · chức năng gan bảo tồn',iv+' trong 30 phút','≥10:2 g mỗi 12 giờ','Tổng 4 g/ngày. Không áp dụng nếu đồng thời suy gan và suy thận nặng. Kiểm tra chỉ định phối hợp theo tác nhân và phác đồ viêm màng não.')
course(31,36,'Cefuroxim axetil · Nhiễm tiết niệu không phức tạp',po+' dạng viên','>30:250 mg mỗi 12 giờ|10–<30:250 mg mỗi 24 giờ|<10:250 mg mỗi 48 giờ','Theo nhãn viên axetil. Hỗn dịch và viên không thay thế trực tiếp theo cùng số mg. Không áp dụng cho cefuroxim natri tiêm.')
course(32,13,'Nhiễm tiết niệu · chủng nhạy, phác đồ uống 500 mg',po+' dạng phóng thích tức thì','≥30:500 mg mỗi 12 giờ','Dưới 30 mL/phút, lịch trên nhãn và ảnh khác nhau nên cần kiểm tra lại. Tránh tizanidin. Uống trước cation đa hóa trị ít nhất 2 giờ hoặc sau ít nhất 6 giờ.')
course(34,23,'Nhiễm da và mô mềm nhạy cảm · không hoại tử',iv+' trong ít nhất 20 phút','>0:600 mg mỗi 8 giờ','Không tiêm tĩnh mạch nhanh. Tốc độ tối đa 30 mg/phút. Nếu tiêu chảy nặng, đánh giá viêm đại tràng do C. difficile.')
course(41,10,'Nhiễm Chlamydia trachomatis không biến chứng · không mang thai',po,'>0:100 mg mỗi 12 giờ trong 7 ngày','Áp dụng cho nhiễm niệu đạo, cổ tử cung hoặc trực tràng. Uống với đủ nước và tránh nằm ngay sau uống để giảm nguy cơ viêm thực quản.')
course(51,24,'Viêm bàng quang cấp không biến chứng ở nữ · E. coli nhạy',po,'>40:3 g một liều duy nhất','Chỉ áp dụng cho fosfomycin trometamol. Hòa tan gói thuốc trong nước nguội rồi uống ngay. Không lặp lại mỗi ngày cho cùng đợt bệnh. Không dùng nếu nghi viêm thận bể thận.')
course(62,17,'Nhiễm tiết niệu phức tạp hoặc viêm thận bể thận · lịch nền 750 mg',po,'≥50:750 mg mỗi 24 giờ|20–49:750 mg mỗi 48 giờ|10–19:750 mg liều đầu, sau đó 500 mg mỗi 48 giờ','Kiểm tra tác nhân và chỉ định fluoroquinolon. Khi giãn khoảng cách, xác định ngày uống kế tiếp, không dùng bù vào ngày nghỉ.')
for(const route of [po,iv+' trong 30–120 phút'])course(63,6,'Viêm phổi bệnh viện do Gram dương nhạy · '+(route===po?'uống':'truyền'),route,'>0:600 mg mỗi 12 giờ','Không tự giảm liều theo CrCl. Kiểm tra công thức máu hằng tuần, nhất là khi suy thận nặng hoặc dùng kéo dài. Rà soát thuốc tăng serotonin và nhu cầu bao phủ Gram âm.')
course(67,'u','Nhiễm khuẩn ổ bụng · phần bao phủ kỵ khí, không phải C. difficile',iv,'>0:500 mg mỗi 12 giờ','Theo phác đồ UCSF. Ảnh eMed ghi khoảng cách ngắn hơn khi CrCl trên 10. Cần phối hợp thuốc phù hợp tác nhân hiếu khí. Không áp dụng khi suy gan nặng.')
course(69,31,'Viêm phổi cộng đồng · khi đã chọn moxifloxacin',po,'>0:400 mg mỗi 24 giờ','Không cần chỉnh liều theo thận đơn thuần. Tránh nếu QT dài, hạ kali chưa điều chỉnh hoặc đang dùng thuốc chống loạn nhịp có nguy cơ kéo dài QT.')
course(75,7,'Điều trị cúm không biến chứng',po,'>60:75 mg mỗi 12 giờ|>30–60:30 mg mỗi 12 giờ|>10–30:30 mg mỗi 24 giờ','Dùng 5 ngày theo nhãn. Khởi trị sớm, ưu tiên trong 48 giờ đầu. Trường hợp nặng hoặc suy giảm miễn dịch cần đánh giá thời gian riêng.')
course(75,7,'Dự phòng cúm sau tiếp xúc theo nhãn',po,'>60:75 mg mỗi 24 giờ|>30–60:30 mg mỗi 24 giờ|>10–30:30 mg mỗi 48 giờ','Nhãn thuốc hướng dẫn ít nhất 10 ngày sau tiếp xúc gần. Nếu đã có triệu chứng, đánh giá lại chỉ định điều trị.')
course(102,8,'Zona ở người có miễn dịch bình thường',po,'≥50:1 g mỗi 8 giờ|30–49:1 g mỗi 12 giờ|10–29:1 g mỗi 24 giờ|<10:500 mg mỗi 24 giờ','Dùng 7 ngày theo nhãn. Bắt đầu sớm sau khởi phát ban. Đảm bảo đủ dịch nếu không chống chỉ định, theo dõi lú lẫn và suy thận.')
course(103,25,'Viêm võng mạc CMV ở người bệnh AIDS · tấn công',po+' cùng thức ăn','≥60:900 mg mỗi 12 giờ|40–59:450 mg mỗi 12 giờ|25–39:450 mg mỗi 24 giờ|10–24:450 mg mỗi 48 giờ','Nhãn viên uống quy định 21 ngày tấn công, sau đó đánh giá chuyển duy trì. Kiểm tra bạch cầu trung tính, tiểu cầu, Hb và nguy cơ thai kỳ. Không bẻ hoặc nghiền viên.')
course(9,18,'Candida máu · chưa dùng liều nạp',iv+' không quá 1,1 mg/phút','>0:200 mg ngày đầu, sau đó 100 mg mỗi 24 giờ','Không lặp liều nạp khi đã được dùng. Cấy máu theo dõi và đánh giá kiểm soát nguồn nhiễm. Theo dõi phát ban, co thắt phế quản hoặc tụt huyết áp trong lúc truyền.')
course(14,19,'Candida xâm lấn · gan bình thường, không dùng thuốc cảm ứng enzym',iv+' trong khoảng 1 giờ','>0:70 mg ngày đầu, sau đó 50 mg mỗi 24 giờ','Không pha với dung dịch glucose. Xác nhận chưa dùng liều nạp. Suy gan vừa hoặc thuốc cảm ứng enzym có thể làm thay đổi liều duy trì.')
course(68,12,'Candida máu · người lớn trên 40 kg',iv+' trong 1 giờ','>0:100 mg mỗi 24 giờ','Đánh giá nguồn nhiễm, theo dõi men gan và kết quả cấy máu. Không áp dụng cho viêm nội tâm mạc hay nhiễm ở mắt.')
course(68,12,'Candida thực quản · người lớn trên 40 kg',iv+' trong 1 giờ','>0:150 mg mỗi 24 giờ','Theo dõi khả năng nuốt, đáp ứng, bất thường chức năng gan và phản ứng trong lúc truyền.')
course(80,29,'Dự phòng nấm xâm lấn ở người nguy cơ cao · viên giải phóng chậm',po,'>0:300 mg mỗi 12 giờ trong ngày đầu, sau đó 300 mg mỗi 24 giờ','Nuốt nguyên viên. Xác nhận chưa dùng liều nạp. Không áp dụng cho hỗn dịch. Rà soát thuốc ức chế miễn dịch, QT và kali.')
course(98,30,'Nhiễm ổ bụng phức tạp · chỉ khi lựa chọn thay thế không phù hợp',iv+' trong 30–60 phút','>0:100 mg liều đầu, sau đó 50 mg mỗi 12 giờ','Nhãn có cảnh báo tăng tử vong. Không áp dụng cho suy gan nặng, nhiễm khuẩn huyết đơn độc hoặc viêm phổi liên quan thở máy. Theo dõi đông máu, kể cả fibrinogen.')
course(101,34,'Nhiễm tiết niệu do chủng nhạy · viên DS',po,'>30:1 viên DS mỗi 12 giờ|15–30:1 viên DS mỗi 24 giờ','Mỗi viên DS gồm 160 mg TMP và 800 mg SMX. Lịch giảm liều theo UCSF. Kiểm tra kali, creatinin và tương tác với spironolacton, thuốc ức chế hệ renin–angiotensin hoặc warfarin. Không dùng lịch này cho Pneumocystis.')
course(39,32,'Nhiễm khuẩn huyết do S. aureus · không viêm phổi',iv+' trong 30 phút','≥30:6 mg/kg mỗi 24 giờ|<30:6 mg/kg mỗi 48 giờ','Dùng cân thực cho phương án này, loại trừ béo phì. Kiểm tra CK trước điều trị và ít nhất hằng tuần, thường xuyên hơn nếu suy thận hoặc đang dùng statin. Đánh giá đau và yếu cơ.')
course(52,33,'Viêm võng mạc CMV · tấn công bằng ganciclovir',iv+' trong 1 giờ','≥70:5 mg/kg mỗi 12 giờ|50–69:2,5 mg/kg mỗi 12 giờ|25–49:2,5 mg/kg mỗi 24 giờ|10–24:1,25 mg/kg mỗi 24 giờ','Dùng cân thực trong phương án này, loại trừ béo phì. Không tiêm nhanh. Kiểm tra công thức máu, tiểu cầu, chức năng thận và thuốc ức chế tủy. Lịch duy trì khác lịch tấn công.')
Object.assign(doseLinks,{"40":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d79a4b28-ef2b-4f0f-baec-002df7d06dd4","41":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4fb524c1-f985-2a8f-e063-6394a90aab7f","42":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=b5a3c547-3bc7-4856-af9c-1bead294f5d9","43":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=434fb630-c8d6-4583-b3ee-8e4ba6552c3d","44":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8519a9d8-7106-4545-bc58-859ee9a6708e","45":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8e3943b5-8c30-4c81-bcfa-aeaaa1d75fb4","46":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d836ae7e-fdbf-4dcb-a90d-ede1dcbc3e67","47":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e54d66fa-93bb-4339-a75e-194a2e4488aa","48":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a4afd48b-003f-4ffa-9ca0-9432b8b0e22b","49":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1d19a6db-6da5-e7de-f929-2d18bdfa2cf5","50":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4972ec74-1d9a-de9b-e063-6394a90af786","51":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=64ac283c-fe6a-49f0-ae85-90ab98e38272","52":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=53cbca4d-3ddc-b11e-e063-6394a90a04fa","53":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=20d62f1a-2e48-69dd-e063-6294a90ace31","54":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2de5ee45-0465-4996-ac00-5bdd352b4ed7","55":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8de337eb-92e1-15b5-e053-2a95a90ac4f1","56":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a720c424-517a-461b-8e13-6c37caf8aa3f","57":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=969a421e-37d8-499e-9e89-67e210bd5d9d","58":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=28b4e26e-206a-4e8a-abfe-774b780e91c3","59":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4616c7ad-be61-7ac0-e063-6394a90ab9ed"})
course(15,40,'Cefaclor phóng thích tức thì · nhiễm nhẹ, chủng nhạy',po,'>10:250 mg mỗi 8 giờ','Không dùng lịch này cho viên phóng thích kéo dài hoặc nhiễm khuẩn nặng. Kiểm tra dị ứng beta-lactam.')
course(17,22,'Viêm bàng quang không biến chứng · phác đồ uống',po,'≥30:500 mg mỗi 12 giờ','Khi CrCl từ 30 đến dưới 60, không vượt 1 g/ngày theo nhãn. Nếu sốt hoặc đau hông lưng, đánh giá lại vị trí nhiễm khuẩn.')
course(21,42,'Viêm họng do liên cầu nhạy · khi đã chọn cefixim',po,'≥60:400 mg mỗi 24 giờ','Dùng ít nhất 10 ngày cho S. pyogenes. Khi suy thận, liều phụ thuộc dạng bào chế. Không bẻ viên để suy liều từ hỗn dịch.')
course(24,43,'Nhiễm mức độ vừa · không phải nhiễm thần kinh trung ương',iv,'>50:1 g mỗi 8 giờ|20–50:1 g mỗi 8 giờ','Nếu bệnh diễn biến nặng hoặc nghi viêm màng não, cần phác đồ khác. Không áp dụng lịch này cho trẻ sơ sinh.')
course(25,44,'Viêm bàng quang không biến chứng · viên cefpodoxim proxetil',po+' cùng thức ăn','≥30:100 mg mỗi 12 giờ|<30:100 mg mỗi 24 giờ','Nhãn ghi 7 ngày. Kiểm tra độ nhạy. Tỷ lệ tiệt trừ vi khuẩn có thể thấp hơn một số lựa chọn khác.')
course(26,45,'Viêm họng hoặc amidan do liên cầu · cefprozil',po,'≥30:500 mg mỗi 24 giờ|<30:250 mg mỗi 24 giờ','Liệu trình 10 ngày. Với hỗn dịch, kiểm tra lại hàm lượng sau khi pha trước khi đổi từ mg sang mL.')
course(33,46,'Viêm họng liên cầu · viên phóng thích tức thì, không dùng thuốc tăng cường HIV',po,'>30:250 mg mỗi 12 giờ','Liệu trình theo nhãn 10 ngày. Rà soát nguy cơ QT dài, colchicin, simvastatin và thuốc ức chế CYP3A. Cần đánh giá độ nhạy với macrolid.')
course(45,53,'Viêm gan B mạn còn bù · chưa dùng nucleosid, viên 0,5 mg',po+' khi đói','≥50:0,5 mg mỗi 24 giờ|30–<50:0,5 mg mỗi 48 giờ|10–<30:0,5 mg mỗi 72 giờ|<10:0,5 mg mỗi 7 ngày','Chọn cách giãn khoảng cách của viên 0,5 mg. Không áp dụng cho kháng lamivudin hay xơ gan mất bù. Kiểm tra HIV và theo dõi bùng phát viêm gan nếu ngừng.')
course(49,59,'Candida miệng họng · chưa dùng liều đầu',po,'>50:200 mg ngày 1, sau đó 100 mg mỗi 24 giờ|≤50:200 mg ngày 1, sau đó 50 mg mỗi 24 giờ','Theo nhãn fluconazol và nguyên tắc giảm liều duy trì eMed. Dùng ít nhất 2 tuần. Không áp dụng cho nhiễm Candida máu, thực quản hay thần kinh trung ương.')
course(71,48,'Viêm bàng quang cấp không biến chứng · monohydrat/macrocrystals 100 mg',po+' cùng thức ăn','>60:100 mg mỗi 12 giờ trong 7 ngày','Theo nhãn chế phẩm phối hợp hai dạng tinh thể. Ảnh eMed còn có lịch của dạng khác. Không dùng cho viêm thận bể thận hoặc thay thế chế phẩm theo số viên.')
course(73,58,'Candida miệng · hỗn dịch 100.000 đơn vị/mL',po,'>50:4 mL (400.000 đơn vị) mỗi 6 giờ','Chia đều hai bên miệng, giữ thuốc trong miệng càng lâu càng tốt trước khi nuốt. Tiếp tục ít nhất 48 giờ sau khi hết triệu chứng. Không điều trị nhiễm nấm xâm lấn.')
course(74,49,'Nhiễm tiết niệu phức tạp do chủng nhạy · khi cần ofloxacin',po,'>50:200 mg mỗi 12 giờ|20–50:200 mg mỗi 24 giờ|<20:200 mg liều đầu, sau đó 100 mg mỗi 24 giờ','Đánh giá nguy cơ tổn thương gân hoặc thần kinh. Chọn dạng uống cho phép lấy chính xác liều, không dùng thuốc nhỏ mắt hay nhỏ tai.')
course(76,50,'Nhiễm tụ cầu nhạy methicillin · phác đồ tiêm 1 g',iv,'>50:1 g mỗi 4 giờ','Theo dõi men gan, công thức máu và tải natri. Không áp dụng cho viêm nội tâm mạc, nhiễm khuẩn huyết phức tạp hoặc MRSA.')
course(78,51,'Viêm họng do liên cầu · penicillin V',po,'>0:250 mg mỗi 6 giờ trong 10 ngày','Hoàn thành đủ liệu trình. Nếu không uống được hoặc bệnh nặng, đánh giá lại đường dùng. Kiểm tra tiền sử dị ứng penicillin.')

function bandFor(list,x){
 const matched=list.filter(({range:r})=>{
  if(r.startsWith('>')&&r.includes('–')){
   const [low,high]=r.slice(1).split('–').map(Number)
   return x>low&&x<=high
  }
  return includesCr(r,x)
 })
 return matched.length===1?matched[0]:null
}
function regimen(id,choice,ctx){
 const {x,weight,bmi,sex,cm}=ctx
 if(!Number.isFinite(x)||x<=0||!Number.isFinite(weight)||weight<=0)return {stop:'Chưa đủ dữ liệu tính liều.'}
 const row=bandFor(choice.bands,x)
 if(id===55&&x<15)return {stop:'CrCl dưới 15 mL/phút. Không dùng imipenem/cilastatin trong phạm vi không lọc máu này. Nhãn chỉ cho phép ngoại lệ nếu tiến hành thẩm tách máu trong 48 giờ.'}
 if(!row)return {stop:'Chưa có lịch đã đối chiếu cho mức CrCl này với chỉ định đã chọn. Không nội suy hoặc làm tròn sang khoảng bên cạnh.'}
 if(bandFor(choice.bands,Number(x.toFixed(2)))!==row)return {stop:'CrCl quá sát ranh giới hiển thị. Kiểm tra số liệu và phác đồ trước khi chọn liều.'}
 if(id===51&&sex!=='F')return {stop:'Phương án này chỉ dành cho nữ có viêm bàng quang không biến chứng.'}
 if(id===68&&weight<=40)return {stop:'Cân nặng không quá 40 kg. Dùng bảng theo kg, không áp dụng liều cố định này.'}
 if([39,52].includes(id)&&(!bmi||bmi>=30||cm<152.4))return {stop:'Cần chiều cao và đánh giá riêng cân nặng tính liều. Chưa quy đổi mg/kg khi béo phì hoặc chiều cao dưới 152,4 cm.'}
 let {dose,range}=row,route=choice.route,action=choice.action,amount=''
 if([39,52].includes(id)){
  const mg=Number(dose.split(' ')[0].replace(',','.'))*weight
  amount='Theo cân thực '+vn(weight)+' kg, liều tính được là '+vn(mg)+' mg/lần trước làm tròn theo chế phẩm.'
 }
 if(id===55){
  const parts=dose.match(/^(\d+) (mg|g) mỗi (\d+) giờ$/)
  const mg=+parts[1]*(parts[2]==='g'?1000:1),interval=+parts[3],daily=mg*24/interval
  if(daily>4000||daily>50*weight)return {stop:'Lịch này vượt giới hạn trong ảnh eMed (4 g imipenem/ngày hoặc 50 mg/kg/ngày). Cần dược sĩ lâm sàng xác minh, không tự giảm từng liều.'}
  route=iv+(mg<=500?' trong 20–30 phút':' trong 40–60 phút')
  amount=vn(mg)+' mg imipenem + '+vn(mg)+' mg cilastatin mỗi lần. '+(24/interval)+' lần trong 24 giờ, tổng '+vn(daily)+' mg imipenem.'
  if(x<30)action='CrCl dưới 30 mL/phút làm tăng nguy cơ co giật. '+action
 }
 return {range,dose,route,action,amount}
}
function setDrugForm(r){
 const id=r.id,list=doseRules[id]||[],panel=$('plan')
 if(!list.length)return
 const options=list.map((c,n)=>'<option value="'+n+'">'+c.indication+'</option>').join('')
 panel.innerHTML='<h2>Gợi ý liều theo chức năng thận</h2>'+
 '<p class="dim">Người lớn, thận ổn định, không lọc máu. Không dùng cho trẻ em, thai kỳ, hồi sức, ECMO hoặc tăng thanh thải thận.</p>'+
 (id===55?'<p class="alertText">Ảnh eMed gộp CrCl ≥60. PRIMAXIN IV tách 60–&lt;90 và ≥90. Chọn đúng nguồn và phác đồ nền trước khi hiệu chỉnh. Không dùng nếu đang dùng valproat mà chưa được đánh giá tương tác.</p>':'')+
 '<label for="clinical">Chỉ định và phác đồ</label><select id="clinical"><option value="">Chọn tình huống phù hợp…</option>'+options+'<option value="other">Khác hoặc chưa xác định</option></select>'+
 '<p id="picked" class="dim"></p>'+
 '<label class="ack"><input type="checkbox" id="screen"><span>Đã kiểm tra chỉ định, chế phẩm, dị ứng, tương tác và chức năng gan. '+(id===55?'Đã đánh giá nguy cơ co giật và loại trừ phối hợp với valproat hoặc ganciclovir. ':'')+'Không có tình huống đặc biệt cần cá thể hóa liều.</span></label>'+
 '<div id="response" role="status"></div>'
 $('clinical').onchange=()=>{$('screen').checked=false;renalUpdate()}
 $('screen').onchange=renalUpdate
}
function refreshDose(ctx){
 if(!current||!doseRules[current]||!$('clinical'))return
 const selected=$('clinical').value,choice=doseRules[current][selected],out=$('response')
 const {x,basis,err,compare,rates,bmi,age,weight,cm}=ctx
 $('picked').textContent=choice?.indication||''
 out.textContent=''
 if(!x){out.textContent=err;return}
 if(current===55&&x<15){out.textContent=regimen(55,doseRules[55][0],ctx).stop;return}
 if(!choice){out.textContent=selected==='other'?'Chưa có lịch phù hợp. Tra ảnh eMed bên dưới hoặc hội chẩn.':'Chọn chỉ định để xác định liều và khoảng cách dùng.';return}
 const plan=regimen(current,choice,ctx)
 if(plan.stop){out.textContent=plan.stop;return}
 const split=compare&&new Set(bases.map(k=>bandFor(choice.bands,rates[k])?.dose)).size>1
 if(split&&!chosen){out.innerHTML='<b class="alertText">Cân nặng làm thay đổi lịch liều.</b> Mở phần CrCl và chạm vào kết quả muốn dùng để xác nhận.';return}
 if(age>92||weight<30||weight>300||x>250||bmi&&bmi<14||cm&&cm<100||ctx.suspect){
  out.textContent='Kiểm tra lại tuổi, thể trạng, cân nặng và đơn vị creatinin. Ngoài phạm vi gợi ý tự động của UniEase.';return
 }
 if([18,20,30,34,62,68,79].includes(current)&&bmi>=30){out.textContent='Bảng có lưu ý riêng cho người béo phì. Cần xác nhận chế độ liều theo thể trạng và vị trí nhiễm trước khi dùng.';return}
 if(!$('screen').checked){out.textContent='Xác nhận các điều kiện ở trên trước khi xem liều.';return}
 const eLabel=current===55&&choice.indication.startsWith('eMed')
 const origin=eLabel?'Ảnh eMed · liều theo hàng đã chọn. Thời gian truyền theo nhãn PRIMAXIN IV.':choice.source==='u'?'UCSF · người lớn không lọc máu':current===55?'Nhãn PRIMAXIN IV · Bảng 3':'Tổng hợp eMed và nhãn thuốc · xem đúng chế phẩm'
 const ref=choice.source==='u'?sources.u:['Nhãn thuốc · DailyMed',doseLinks[choice.source]]
 out.innerHTML='<div class="rx"><b>'+rows[current-1].name+'</b><p class="dim">CrCl '+displayRate(x)+' mL/phút ('+basis+') · '+(plan.range==='>0'?'Liều không chia theo CrCl':'Mức '+plan.range.replaceAll('<','&lt;')+' mL/phút')+'</p>'+
 '<strong>'+plan.dose+'</strong><b>'+plan.route+'</b>'+(plan.amount?'<p>'+plan.amount+'</p>':'')+
 '<p>'+plan.action+'</p><p class="dim">'+origin+'</p>'+link(ref)+
 (current===55?'<p class="alertText">Nếu dùng PRIMAXIN IV, áp dụng đúng dòng trên nhãn theo phác đồ nền. Không ghép các hàng giữa hai nguồn.</p>':'')+'</div>'
}
