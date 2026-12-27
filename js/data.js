/* ==========================================================================
   CHẠM - Dữ liệu nội dung toàn bộ các phân khu & dải nội dung
   ========================================================================== */

window.CHAM_DATA = {
  brand: {
    name: 'CHẠM',
    subtitle: 'Không gian văn hóa Hồ Chí Minh của học sinh THPT Thành phố Bác',
    slogan: 'Chạm công nghệ – Sáng hồn văn hóa – Tiếp bước Người',
    poem: `Chạm trang công nghệ rạng ngời,\nChạm miền văn hóa sáng ngời lời Cha.\nChạm tình yêu mến bao la,\nChạm lòng tự hào, chung tay dựng xây.`,
    credit: 'Dự án sáng tạo – Học sinh THPT Thành phố Hồ Chí Minh • Khởi xướng từ Trường THPT Nguyễn Chí Thanh'
  },

  channels: [
    {
      id: 'youtube',
      name: 'YouTube',
      handle: '@chamtphcm',
      desc: 'MV múa, ca khúc về Bác Hồ & video Không gian văn hóa tại các phường',
      url: 'https://www.youtube.com/@chamtphcm',
      color: '#c4302b'
    },
    {
      id: 'spotify',
      name: 'Spotify',
      handle: 'CHẠM Podcast & Nhạc',
      desc: 'Podcast kể chuyện Bác Hồ & tuyển tập âm nhạc dự án CHẠM',
      url: 'https://open.spotify.com/user/31vufpgwfbngmwrcby7n62zthgkq',
      color: '#1db954'
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@cham.tphcm',
      desc: 'Video ngắn sáng tạo, hậu trường dự án & điểm chạm TP.HCM',
      url: 'https://www.tiktok.com/@cham.tphcm?lang=en',
      color: '#111111'
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'CHẠM – Không gian văn hóa',
      desc: 'Cập nhật tin tức, bài viết cộng đồng & kết nối học sinh THPT',
      url: 'https://www.facebook.com/profile.php?id=61597921445107',
      color: '#1877f2'
    }
  ],

  homeIntro: {
    title: 'Giới thiệu Website CHẠM',
    paragraphs: [
      'CHẠM là Không gian văn hóa Hồ Chí Minh trên nền tảng số do học sinh Trường THPT Nguyễn Chí Thanh khởi xướng, kết nối cộng đồng học sinh THPT tại Thành phố Hồ Chí Minh.',
      'Lấy cảm hứng từ sắc vàng đồng cổ điển hòa quyện cùng nền giấy gió trang nhã, CHẠM là điểm giao thoa giữa truyền thống và công nghệ: nơi những lời dạy, áng thơ văn của Bác Hồ và lịch sử Thành phố mang tên Bác được tái hiện sinh động qua mô hình 3D, bản đồ tương tác, học liệu số Ngữ văn 12, podcast và tranh minh họa AI.'
    ],
    highlights: [
      { title: 'Cổ điển mà trang nhã', desc: 'Tông màu vàng đồng – giấy gió gợi nhắc trang sách quý và chiều sâu di sản văn hóa dân tộc.' },
      { title: 'Bố cục 7 dải thống nhất', desc: 'Mỗi phân khu được tổ chức khoa học từ Giới thiệu, Học liệu, Tranh/Poster, 3D, Video/Podcast đến Sáng tác và Sưu tầm.' },
      { title: 'Chạm để trải nghiệm 3D & Bản đồ', desc: 'Tương tác trực tiếp mô hình 3D Bến Nhà Rồng, Lăng Bác và Bản đồ điểm chạm 5 địa bàn tiêu biểu TP.HCM.' }
    ]
  },

  exploreCards: [
    {
      id: 'loi-bac',
      imgSrc: 'assets/images/chan-dung-bac-1946.jpg',
      title: 'LỜI BÁC SÁNG ĐỜI TA',
      desc: 'Học tập & làm theo lời Bác qua học liệu, tư liệu ảnh lịch sử, mô hình 3D Lăng Bác – Bến Nhà Rồng và podcast.',
      cta: 'Khám phá phân khu →'
    },
    {
      id: 'hoc-tho-van',
      imgSrc: 'assets/images/tuyen-ngon-1945.jpg',
      title: 'HỌC THƠ VĂN BÁC HỒ',
      desc: 'Kho học liệu số Ngữ văn 12: Tuyên ngôn độc lập, Mộ, Cảnh khuya, Ngắm trăng, Varen và Phan Bội Châu.',
      cta: 'Mở kho học liệu →'
    },
    {
      id: 'tu-hao-tphcm',
      imgSrc: 'assets/images/tuong-dai-bac-hcm.jpg',
      title: 'TỰ HÀO THÀNH PHỐ MANG TÊN BÁC',
      desc: 'Không gian văn hóa Hồ Chí Minh tại TP.HCM qua tư liệu, poster, mô hình 3D và sáng tác học sinh.',
      cta: 'Xem triển lãm số →'
    },
    {
      id: 'ban-do-diem-cham',
      imgSrc: 'assets/images/ben-thanh.jpg',
      title: 'BẢN ĐỒ ĐIỂM CHẠM (3D)',
      desc: 'Khám phá tri thức văn hóa – lịch sử tại Xóm Chiếu, Tân Bình, Sài Gòn, Bến Thành và Củ Chi.',
      cta: 'Mở bản đồ tương tác →'
    }
  ],

  homeGallery: [
    {
      imgSrc: 'assets/images/ben-nha-rong-dem.jpg',
      tag: 'Xóm Chiếu • 1911',
      title: 'Bến Nhà Rồng về đêm bên sông Sài Gòn',
      desc: 'Ánh đèn lung linh soi bóng di tích lịch sử nơi người thanh niên Nguyễn Tất Thành ra đi tìm đường cứu nước.',
      cls: 'span-2 tall'
    },
    {
      imgSrc: 'assets/images/tuong-dai-bac-hcm.jpg',
      tag: 'Trung tâm Sài Gòn',
      title: 'Tượng đài Chủ tịch Hồ Chí Minh',
      desc: 'Biểu tượng trang trọng trước trụ sở UBND TP.HCM trên phố đi bộ Nguyễn Huệ.',
      cls: ''
    },
    {
      imgSrc: 'assets/images/buu-dien-sai-gon.jpg',
      tag: 'Kiến trúc Di sản',
      title: 'Bưu điện Trung tâm Sài Gòn',
      desc: 'Công trình kiến trúc cổ kính lưu giữ nhịp sống văn hóa hơn trăm năm của Thành phố.',
      cls: ''
    },
    {
      imgSrc: 'assets/images/landmark-81.jpg',
      tag: 'TP.HCM Hiện đại',
      title: 'Đường chân trời bên sông Sài Gòn',
      desc: 'Biểu trưng cho sức sống vươn cao, năng động và hội nhập của Thành phố mang tên Bác.',
      cls: 'span-2'
    },
    {
      imgSrc: 'assets/images/dinh-doc-lap.jpg',
      tag: 'Di tích Quốc gia đặc biệt',
      title: 'Dinh Độc Lập – Dấu ấn 30/4/1975',
      desc: 'Nơi khắc ghi khoảnh khắc lịch sử thống nhất non sông đất nước.',
      cls: ''
    },
    {
      imgSrc: 'assets/images/nha-hat-tphcm.jpg',
      tag: 'Văn hóa Nghệ thuật',
      title: 'Nhà hát Thành phố Hồ Chí Minh',
      desc: 'Không gian biểu diễn nghệ thuật kinh điển giữa lòng Quận 1.',
      cls: ''
    },
    {
      imgSrc: 'assets/images/dia-dao-cu-chi.jpg',
      tag: 'Đất thép Củ Chi',
      title: 'Địa đạo Củ Chi – Ý chí quật cường',
      desc: 'Minh chứng cho trí tuệ và lòng yêu nước bất khuất của quân dân Thành phố.',
      cls: 'span-2'
    }
  ],

  /* ========================================================================
     B. PHÂN KHU LỜI BÁC SÁNG ĐỜI TA (7 DẢI)
     ======================================================================== */
  loiBac: {
    title: 'Lời Bác sáng đời ta',
    heroBg: 'assets/images/chan-dung-bac-1946.jpg',
    subtitle: 'Học tập và làm theo tư tưởng, đạo đức, phong cách Hồ Chí Minh trong học đường THPT',
    bands: [
      {
        num: 'Dải 1',
        id: 'lb-d1',
        title: 'Lời giới thiệu phân khu',
        subtitle: 'Ánh sáng tư tưởng Hồ Chí Minh soi đường thế hệ trẻ',
        type: 'intro',
        content: {
          lead: 'Phân khu “Lời Bác sáng đời ta” lưu giữ những lời căn dặn ân cần của Chủ tịch Hồ Chí Minh dành cho học sinh, sinh viên Việt Nam; đồng thời tái hiện hành trình tìm đường cứu nước vĩ đại qua góc nhìn sáng tạo của tuổi trẻ Trường THPT Nguyễn Chí Thanh.',
          points: [
            'Hệ thống hóa lời dạy của Bác gắn với rèn luyện đạo đức, trí tuệ và khát vọng cống hiến.',
            'Kết hợp tư liệu lịch sử, tranh vẽ học đường, mô hình 3D di tích và các tác phẩm nghệ thuật tự sáng tác.'
          ]
        }
      },
      {
        num: 'Dải 2',
        id: 'lb-d2',
        title: 'Học liệu: Lời dạy của Bác & Sách về Bác',
        subtitle: 'Những lời dạy đối với học sinh và tủ sách giới thiệu',
        type: 'study-quotes',
        quotes: [
          {
            text: '“Non sông Việt Nam có trở nên tươi đẹp hay không, dân tộc Việt Nam có bước tới đài vinh quang để sánh vai với các cường quốc năm châu được hay không, chính là nhờ một phần lớn ở công học tập của các em.”',
            source: 'Thư gửi các học sinh nhân ngày khai trường đầu tiên của nước Việt Nam Dân chủ Cộng hòa (9/1945)'
          },
          {
            text: '“Yêu Tổ quốc, yêu đồng bào • Học tập tốt, lao động tốt • Đoàn kết tốt, kỷ luật tốt • Giữ gìn vệ sinh thật tốt • Khiêm tốn, thật thà, dũng cảm.”',
            source: '5 điều Bác Hồ dạy thiếu niên, nhi đồng'
          },
          {
            text: '“Đâu cần thanh niên có, việc gì khó có thanh niên.”',
            source: 'Lời căn dặn của Bác Hồ đối với thế hệ trẻ'
          }
        ],
        books: [
          {
            tag: 'Sách của Bác',
            title: 'Đường Kách Mệnh (1927)',
            desc: 'Tác phẩm đặt nền móng tư tưởng cách mạng, khẳng định vai trò của đạo đức cách mạng và lý tưởng phụng sự nhân dân.'
          },
          {
            tag: 'Sách về Bác',
            title: 'Búp Sen Xanh – Sơn Tùng',
            desc: 'Tiểu thuyết lịch sử khắc họa tuổi thơ và những năm tháng tuổi trẻ đầy hoài bão của Nguyễn Tất Thành trước khi ra đi tìm đường cứu nước.'
          },
          {
            tag: 'Bài viết chuyên đề',
            title: 'Di chúc của Chủ tịch Hồ Chí Minh (1969)',
            desc: 'Văn kiện lịch sử kết tinh tư tưởng nhân văn, tình yêu thương đồng bào và niềm tin son sắt vào thế hệ trẻ.'
          }
        ]
      },
      {
        num: 'Dải 3',
        id: 'lb-d3',
        title: 'Hình ảnh tư liệu / Tranh vẽ / Hành trình cứu nước',
        subtitle: 'Tư liệu lịch sử chân thực & Dấu mốc hành trình tìm đường cứu nước',
        type: 'gallery',
        items: [
          {
            tag: 'Ảnh tư liệu (1946)',
            title: 'Chân dung Chủ tịch Hồ Chí Minh',
            desc: 'Bức ảnh chân dung lịch sử năm 1946 lưu giữ thần thái giản dị, nhân từ và kiên định của Chủ tịch Hồ Chí Minh.',
            imgSrc: 'assets/images/chan-dung-bac-1946.jpg'
          },
          {
            tag: 'Di tích Bến Nhà Rồng',
            title: 'Bến Nhà Rồng – Nơi Người ra đi (5/6/1911)',
            desc: 'Hình ảnh thực tế Bảo tàng Hồ Chí Minh – Chi nhánh TP.HCM bên bờ sông Sài Gòn, nơi người thanh niên Nguyễn Tất Thành lên tàu Amiral Latouche-Tréville.',
            imgSrc: 'assets/images/ben-nha-rong.jpg'
          },
          {
            tag: 'Di tích Ba Đình',
            title: 'Lăng Chủ tịch Hồ Chí Minh tại Quảng trường Ba Đình',
            desc: 'Công trình tưởng niệm trang nghiêm tại Thủ đô Hà Nội, nơi hội tụ tấm lòng kính yêu của nhân dân cả nước.',
            imgSrc: 'assets/images/lang-bac.jpg'
          }
        ],
        timeline: [
          { year: '1911', title: 'Bến Nhà Rồng', desc: 'Ngày 5/6/1911, Nguyễn Tất Thành rời cảng Sài Gòn ra đi tìm đường cứu nước.' },
          { year: '1920', title: 'Luận cương Lênin', desc: 'Đọc Sơ thảo Luận cương của Lênin, tìm thấy con đường giải phóng dân tộc.' },
          { year: '1930', title: 'Thành lập Đảng', desc: 'Chủ trì Hội nghị hợp nhất, thành lập Đảng Cộng sản Việt Nam.' },
          { year: '1941', title: 'Trở về Pác Bó', desc: 'Sau 30 năm bôn ba, Người trở về Tổ quốc trực tiếp lãnh đạo cách mạng.' }
        ]
      },
      {
        num: 'Dải 4',
        id: 'lb-d4',
        title: 'Mô hình 3D: Lăng Chủ tịch & Bến Nhà Rồng',
        subtitle: 'Xoay, thu phóng và khám phá kiến trúc di tích lịch sử trong không gian Web 3D',
        type: '3d-viewer',
        defaultModel: 'nharong',
        models: ['nharong', 'langbac']
      },
      {
        num: 'Dải 5',
        id: 'lb-d5',
        title: 'Video / MV / Podcast',
        subtitle: 'Podcast kể chuyện, tuyển tập bài hát học sinh NCT & dân ca về Bác',
        type: 'media',
        items: [
          {
            kind: 'Podcast',
            title: 'Podcast: Người thanh niên Nguyễn Tất Thành và chuyến tàu năm ấy',
            desc: 'Giọng đọc truyền cảm của học sinh THPT Nguyễn Chí Thanh kể lại dấu mốc ngày 5/6/1911 tại Bến Nhà Rồng.',
            duration: '08:24',
            sourceLabel: 'Nhúng Audio / Google Drive',
            transcript: 'Sáng ngày 5 tháng 6 năm 1911, từ bến cảng Nhà Rồng, người thanh niên yêu nước Nguyễn Tất Thành với tên gọi Văn Ba đã lên con tàu Amiral Latouche-Tréville, mang theo khát vọng tìm con đường giải phóng dân tộc...'
          },
          {
            kind: 'Tuyển tập ca khúc',
            title: 'Tuyển tập bài hát về Bác Hồ do học sinh NCT thực hiện',
            desc: 'Liên khúc “Ai yêu Bác Hồ Chí Minh hơn thiếu niên nhi đồng” & “Bác Hồ một tình yêu bao la” phiên bản acoustic học đường.',
            duration: '06:45',
            sourceLabel: 'Nhúng YouTube',
            transcript: 'Phần trình diễn của Đội Văn nghệ Trường THPT Nguyễn Chí Thanh trong không gian văn hóa Hồ Chí Minh.'
          },
          {
            kind: 'Video Dân ca',
            title: 'Video hát dân ca Bác Hồ (Phần 1 – Khúc dạo đầu)',
            desc: 'Làn điệu dân ca ví, giặm Nghệ Tĩnh ca ngợi quê hương Làng Sen và tình cảm kính yêu dành cho Người.',
            duration: '04:12',
            sourceLabel: 'Nhúng YouTube / Drive',
            transcript: 'Khúc hát dân ca mộc mạc, sâu lắng mở đầu cho chương trình nghệ thuật “Theo dấu chân Người”.'
          }
        ]
      },
      {
        num: 'Dải 6',
        id: 'lb-d6',
        title: 'Góc sáng tác (Thơ / Văn / Dân ca)',
        subtitle: 'Sáng tác của học sinh theo lý tưởng Bác Hồ',
        type: 'creative',
        items: [
          {
            tag: 'Tuyển tập thơ',
            title: 'Theo dấu chân Người, mang lý tưởng Người',
            body: `Từ bến Nhà Rồng sóng vỗ năm xưa,\nNgười ra đi giữa nắng gió ban trưa.\nMang theo hồn nước, mang theo khát vọng,\nĐể hôm nay rạng rỡ ánh sao đưa.\n\nTuổi trẻ chúng em dưới mái trường xanh,\nChạm trang sử vàng, khắc ghi lời dặn.\nSống đẹp, học chăm, dựng xây thành phố,\nXứng danh cháu ngoan của Bác kính yêu.`
          },
          {
            tag: 'Văn nghị luận',
            title: 'Con đường Người đi, dân tộc ta đi',
            body: `Con đường mà Chủ tịch Hồ Chí Minh đã lựa chọn không chỉ là hành trình đi tìm độc lập cho một dân tộc thuộc địa, mà còn là con đường đi tìm phẩm giá, tri thức và tương lai cho mỗi người Việt Nam. Với học sinh thế hệ số hôm nay, bước tiếp con đường của Người chính là học tập nghiêm túc, làm chủ công nghệ, giữ gìn bản sắc văn hóa và sống có trách nhiệm với cộng đồng.`
          },
          {
            tag: 'Sáng tác dân ca',
            title: 'Khúc hát Làng Sen gửi Thành phố Bác',
            body: `Ơi câu ví quê hương từ Làng Sen tỏa ngát,\nVượt ngàn trùng xa tới Bến Nhà Rồng.\nHọc sinh hôm nay chung một tấm lòng,\nGìn giữ lời Cha sáng mãi ngàn năm.`
          }
        ]
      },
      {
        num: 'Dải 7',
        id: 'lb-d7',
        title: 'Góc sưu tầm',
        subtitle: 'Những sáng tác nghệ thuật tiêu biểu về Chủ tịch Hồ Chí Minh',
        type: 'collection',
        items: [
          { tag: 'Âm nhạc', title: 'Từ Làng Sen (Phạm Tuyên)', desc: 'Ca khúc bất hủ ngợi ca quê hương và tấm lòng cao cả của Bác Hồ.' },
          { tag: 'Thơ ca', title: 'Bác ơi! (Tố Hữu)', desc: 'Khúc bi tráng xúc động viết năm 1969 về cuộc đời thanh cao và tình thương bao la của Người.' },
          { tag: 'Hội họa', title: 'Bác Hồ ở chiến khu Việt Bắc (Dương Bích Liên)', desc: 'Tác phẩm sơn mài kinh điển thể hiện phong thái ung dung, giản dị của vị lãnh tụ.' }
        ]
      }
    ]
  },

  /* ========================================================================
     C. PHÂN KHU HỌC THƠ VĂN BÁC HỒ - KHO HỌC LIỆU SỐ NGỮ VĂN 12 (7 DẢI)
     ======================================================================== */
  hocThoVan: {
    title: 'Học thơ văn Bác Hồ',
    heroBg: 'assets/images/tuyen-ngon-1945.jpg',
    subtitle: 'Kho học liệu số Ngữ văn 12 – Kết hợp phân tích văn bản, Ebook tương tác và tranh minh họa AI',
    bands: [
      {
        num: 'Dải 1',
        id: 'hv-d1',
        title: 'Giới thiệu phân khu & Ebook Ngữ văn 12',
        subtitle: 'Phong cách nghệ thuật Hồ Chí Minh và Ebook học liệu số',
        type: 'ebook-intro',
        lead: 'Kho học liệu số Ngữ văn 12 hệ thống hóa 5 tác phẩm trọng tâm của Chủ tịch Hồ Chí Minh trong chương trình THPT, giúp học sinh nắm vững hoàn cảnh sáng tác, giá trị nội dung, nghệ thuật và liên hệ thực tiễn qua tranh minh họa AI.',
        ebookTitle: 'Ebook: Thơ văn Hồ Chí Minh – Chạm vào chiều sâu văn hóa',
        ebookChapters: [
          { title: 'Chương 1: Quan điểm sáng tác Hồ Chí Minh', body: 'Bác coi văn nghệ là vũ khí chiến đấu lợi hại; luôn chú trọng tính chân thực, tính dân tộc và đối tượng tiếp nhận (“Viết cho ai? Viết để làm gì?”).' },
          { title: 'Chương 2: Văn chính luận – Sức mạnh lập luận', body: 'Tiêu biểu là “Tuyên ngôn độc lập” (1945) với cấu trúc chặt chẽ, lý lẽ đanh thép, dẫn chứng xác thực và giọng văn hào hùng.' },
          { title: 'Chương 3: Thơ ca Nhật ký trong tù & Thơ chiến khu', body: 'Vừa mang vẻ đẹp cổ điển (tứ tuyệt Đường luật, thiên nhiên, trăng, núi) vừa tràn đầy tinh thần thép và ánh sáng hiện đại của người chiến sĩ cách mạng.' },
          { title: 'Chương 4: Truyện ký – Nghệ thuật trào phúng sắc bén', body: 'Tiêu biểu là “Những trò lố hay là Va-ren và Phan Bội Châu” với bút pháp tương phản, châm biếm sâu cay thực dân Pháp.' }
        ]
      },
      {
        num: 'Dải 2',
        id: 'hv-d2',
        title: 'Học liệu bài “Tuyên ngôn độc lập” (1945)',
        subtitle: 'Áng văn chính luận mẫu mực – Khai sinh nước Việt Nam Dân chủ Cộng hòa',
        type: 'literature-card',
        work: {
          genre: 'Văn chính luận • Sáng tác ngày 2/9/1945 tại Quảng trường Ba Đình',
          imgSrc: 'assets/images/tuyen-ngon-1945.jpg',
          imgCaption: 'Quảng trường Ba Đình ngày 2/9/1945 – Ảnh tư liệu lịch sử',
          summary: 'Tác phẩm tuyên bố trước quốc dân đồng bào và toàn thế giới về nền độc lập, tự do của dân tộc Việt Nam.',
          highlights: [
            'Mở đầu: Trích dẫn Tuyên ngôn Độc lập Mỹ (1776) và Tuyên ngôn Nhân quyền và Dân quyền Pháp (1791) – dùng “gậy ông đập lưng ông”, nâng quyền dân tộc lên ngang hàng quyền con người.',
            'Phần giữa: Vạch trần tội ác thực dân Pháp trên mọi phương diện (chính trị, kinh tế, văn hóa) và khẳng định cuộc đấu tranh chính nghĩa của nhân dân ta.',
            'Kết thúc: Tuyên bố thoát ly hẳn quan hệ thực dân, khẳng định ý chí quyết giữ vững quyền tự do, độc lập.'
          ],
          quote: '“Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập.”'
        }
      },
      {
        num: 'Dải 3',
        id: 'hv-d3',
        title: 'Học liệu bài “Mộ” (Chiều tối)',
        subtitle: 'Rút trong tập “Nhật ký trong tù” (1942 – 1943)',
        type: 'poem-study',
        poem: {
          title: 'Mộ (Chiều tối)',
          phienAm: `Quyện điểu quy lâm tầm túc thụ,\nCô vân mạn mạn độ thiên không.\nSơn thôn thiếu nữ ma bao túc,\nBao túc ma hoàn, lô dĩ hồng.`,
          text: `Chim mỏi về rừng tìm chốn ngủ,\nChòm mây trôi nhẹ giữa tầng không.\nCô em xóm núi xay ngô tối,\nXay hết, lò than đã rực hồng.`,
          analysis: 'Bài thơ vận động từ bóng tối sang ánh sáng, từ cái lạnh lẽo nơi đất khách đến hơi ấm của sự sống lao động. Chữ “hồng” ở cuối bài là nhãn tự tỏa sáng tinh thần lạc quan cách mạng của Bác.',
          imgSrc: 'assets/images/chan-dung-bac-1946.jpg',
          aiArtLabel: 'Tư liệu: Chủ tịch Hồ Chí Minh – Tác giả tập thơ “Nhật ký trong tù”'
        }
      },
      {
        num: 'Dải 4',
        id: 'hv-d4',
        title: 'Học liệu bài “Cảnh khuya”',
        subtitle: 'Sáng tác năm 1947 tại chiến khu Việt Bắc',
        type: 'poem-study',
        poem: {
          title: 'Cảnh khuya',
          text: `Tiếng suối trong như tiếng hát xa,\nTrăng lồng cổ thụ bóng lồng hoa.\nCảnh khuya như vẽ người chưa ngủ,\nChưa ngủ vì lo nỗi nước nhà.`,
          analysis: 'Bức tranh thiên nhiên Việt Bắc lung linh đa tầng ánh sáng (“trăng lồng cổ thụ bóng lồng hoa”). Điệp ngữ liên hoàn “chưa ngủ” kết nối tâm hồn thi sĩ yêu thiên nhiên với trái tim người lãnh tụ ngày đêm lo cho vận mệnh dân tộc.',
          imgSrc: 'assets/images/den-ben-duoc.jpg',
          aiArtLabel: 'Không gian thiên nhiên – Di tích Đền Bến Dược giữa rừng xanh'
        }
      },
      {
        num: 'Dải 5',
        id: 'hv-d5',
        title: 'Học liệu bài “Những trò lố hay là Va-ren và Phan Bội Châu”',
        subtitle: 'Truyện ngắn viết bằng tiếng Pháp, đăng báo Người cùng khổ (1925)',
        type: 'literature-card',
        work: {
          genre: 'Truyện ngắn trào phúng • Bút pháp tương phản sắc sảo',
          summary: 'Lật tẩy bộ mặt giả nhân giả nghĩa của Toàn quyền Đông Dương Va-ren khi hứa hẹn “chăm sóc” vụ án Phan Bội Châu.',
          highlights: [
            'Nhân vật Va-ren: Lố bịch, ba hoa, phản bội lý tưởng xã hội chủ nghĩa để làm tay sai cho thực dân.',
            'Nhân vật Phan Bội Châu: Im lặng đầy khinh bỉ, giữ trọn khí phách hiên ngang của bậc chí sĩ yêu nước.',
            'Nghệ thuật: Kết cấu đối lập gay gắt, lời văn giễu nhại, giọng điệu châm biếm sâu cay.'
          ],
          quote: 'Sự im lặng của Phan Bội Châu là bản án đanh thép nhất đối với trò hề chính trị của Va-ren.'
        }
      },
      {
        num: 'Dải 6',
        id: 'hv-d6',
        title: 'Học liệu bài “Ngắm trăng” (Vọng nguyệt)',
        subtitle: 'Rút trong tập “Nhật ký trong tù” (1942 – 1943)',
        type: 'poem-study',
        poem: {
          title: 'Ngắm trăng (Vọng nguyệt)',
          phienAm: `Ngục trung vô tửu diệc vô hoa,\nĐối thử lương tiêu nại nhược hà?\nNhân hướng song tiền khán minh nguyệt,\nNguyệt tòng song khích khán thi gia.`,
          text: `Trong tù không rượu cũng không hoa,\nCảnh đẹp đêm nay, khó hững hờ.\nNgười ngắm trăng soi ngoài cửa sổ,\nTrăng nhòm khe cửa ngắm nhà thơ.`,
          analysis: 'Cuộc vượt ngục tinh thần kỳ diệu của người tù cách mạng: vượt qua song sắt nhà tù để giao hòa trọn vẹn với ánh trăng tri kỷ. Cấu trúc đối xứng “Người ngắm trăng – Trăng ngắm nhà thơ” khẳng định tầm vóc tự do nội tại của Bác.',
          imgSrc: 'assets/images/lang-bac.jpg',
          aiArtLabel: 'Tư liệu: Lăng Chủ tịch Hồ Chí Minh – Nơi tưởng niệm vị lãnh tụ, nhà thơ lớn'
        }
      },
      {
        num: 'Dải 7',
        id: 'hv-d7',
        title: 'Sưu tầm tư liệu & Hình ảnh gắn với thơ văn Bác Hồ',
        subtitle: 'Tư liệu lịch sử và không gian di tích gắn liền với sáng tác của Người',
        type: 'gallery',
        items: [
          {
            tag: 'Tư liệu 1945',
            title: 'Quảng trường Ba Đình – Ngày Độc lập 2/9/1945',
            desc: 'Khoảnh khắc lịch sử khi Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa.',
            imgSrc: 'assets/images/tuyen-ngon-1945.jpg'
          },
          {
            tag: 'Tư liệu 1946',
            title: 'Chân dung Bác Hồ thời kỳ đầu kháng chiến',
            desc: 'Bức ảnh tư liệu quý ghi lại phong thái ung dung, giản dị của Người giữa bộn bề việc nước.',
            imgSrc: 'assets/images/chan-dung-bac-1946.jpg'
          },
          {
            tag: 'Di tích lịch sử',
            title: 'Bến Nhà Rồng – Nơi khởi nguồn khát vọng tự do',
            desc: 'Địa danh lịch sử gắn liền với hành trình ra đi tìm đường cứu nước của người thanh niên Nguyễn Tất Thành.',
            imgSrc: 'assets/images/ben-nha-rong.jpg'
          }
        ]
      }
    ]
  },

  /* ========================================================================
     D. PHÂN KHU TỰ HÀO THÀNH PHỐ MANG TÊN BÁC (7 DẢI)
     ======================================================================== */
  tuHaoTphcm: {
    title: 'Tự hào Thành phố mang tên Bác',
    heroBg: 'assets/images/landmark-81.jpg',
    subtitle: 'Xây dựng Không gian văn hóa Hồ Chí Minh gắn với bản sắc, sáng tạo và trách nhiệm công dân số tại TP.HCM',
    bands: [
      {
        num: 'Dải 1',
        id: 'th-d1',
        title: 'Lời giới thiệu phân khu',
        subtitle: 'Thành phố Hồ Chí Minh – Văn minh, hiện đại, nghĩa tình',
        type: 'intro',
        content: {
          lead: 'Thành phố Hồ Chí Minh vinh dự mang tên Chủ tịch Hồ Chí Minh – nơi Người ra đi tìm đường cứu nước năm 1911. Phân khu này lan tỏa tinh thần Không gian văn hóa Hồ Chí Minh tại các trường THPT và địa bàn phường, xã trên toàn Thành phố.',
          points: [
            'Kết nối di sản lịch sử với giải pháp trẻ cho đô thị hiện đại (công dân số văn minh, giải quyết điểm nghẽn đô thị).',
            'Trưng bày tranh AI, poster, infographic, mô hình 3D do học sinh tự thiết kế.'
          ]
        }
      },
      {
        num: 'Dải 2',
        id: 'th-d2',
        title: 'Tài liệu tham khảo về Không gian văn hóa Hồ Chí Minh',
        subtitle: 'Nguồn tư liệu chính thống phục vụ học tập và nghiên cứu',
        type: 'study-quotes',
        quotes: [
          {
            text: '“Xây dựng Không gian văn hóa Hồ Chí Minh tại Thành phố Hồ Chí Minh là để tư tưởng, đạo đức, phong cách và sự nghiệp của Chủ tịch Hồ Chí Minh thấm sâu vào đời sống, trở thành nguồn sức mạnh nội sinh của người dân Thành phố.”',
            source: 'Định hướng xây dựng Không gian văn hóa Hồ Chí Minh – TP.HCM'
          }
        ],
        books: [
          { tag: 'Nguồn tham khảo', title: 'Đề án Không gian văn hóa Hồ Chí Minh trong trường học', desc: 'Tài liệu hướng dẫn triển khai các mô hình không gian văn hóa vật thể và phi vật thể tại các trường THPT.' },
          { tag: 'Nguồn tham khảo', title: 'Lịch sử Sài Gòn – Thành phố Hồ Chí Minh', desc: 'Tổng hợp các dấu mốc lịch sử từ Bến Nhà Rồng, Cách mạng Tháng Tám đến công cuộc đổi mới.' },
          { tag: 'Nguồn tham khảo', title: 'Cẩm nang Công dân số Thành phố Hồ Chí Minh', desc: 'Hướng dẫn học sinh ứng xử văn minh trên không gian mạng theo chuẩn mực đạo đức Hồ Chí Minh.' }
        ]
      },
      {
        num: 'Dải 3',
        id: 'th-d3',
        title: 'Tranh AI, Poster & Infographic chủ đề dự án',
        subtitle: 'Tuyển tập tranh AI về TP.HCM, Poster “Bốn điểm nghẽn đô thị” & Infographic “Công dân số văn minh”',
        type: 'gallery',
        items: [
          {
            tag: 'Hình ảnh thực tế',
            title: 'Tượng đài Chủ tịch Hồ Chí Minh trước Trụ sở UBND TP.HCM',
            desc: 'Biểu tượng trang trọng tại trung tâm Phố đi bộ Nguyễn Huệ – nơi gắn kết di sản lịch sử với nhịp sống đô thị hiện đại.',
            imgSrc: 'assets/images/tuong-dai-bac-hcm.jpg'
          },
          {
            tag: 'Di sản kiến trúc',
            title: 'Chợ Bến Thành – Dấu ấn hơn một thế kỷ của Sài Gòn',
            desc: 'Tháp đồng hồ cửa Nam biểu tượng, nay kết nối trực tiếp với nhà ga trung tâm tuyến Metro số 1.',
            imgSrc: 'assets/images/ben-thanh.jpg'
          },
          {
            tag: 'TP.HCM Hiện đại',
            title: 'Landmark 81 & Đường chân trời sông Sài Gòn',
            desc: 'Diện mạo đô thị trẻ trung, hội nhập và phát triển bền vững của Thành phố mang tên Bác.',
            imgSrc: 'assets/images/landmark-81.jpg'
          },
          {
            tag: 'Di tích lịch sử',
            title: 'Dinh Độc Lập – Dấu ấn đại thắng mùa Xuân 1975',
            desc: 'Công trình lịch sử – kiến trúc gắn liền với ngày non sông thu về một mối.',
            imgSrc: 'assets/images/dinh-doc-lap.jpg'
          },
          {
            tag: 'Văn hóa đô thị',
            title: 'Bưu điện Trung tâm & Nhà hát Thành phố',
            desc: 'Cặp công trình di sản trăm năm tuổi giữa trung tâm Sài Gòn – điểm hẹn của du khách và học sinh.',
            imgSrc: 'assets/images/buu-dien-sai-gon.jpg'
          },
          {
            tag: 'Đất thép anh hùng',
            title: 'Địa đạo Củ Chi – Bài học sống về lòng yêu nước',
            desc: 'Điểm đến về nguồn giúp học sinh THPT hiểu sâu sắc truyền thống kiên cường của nhân dân Thành phố.',
            imgSrc: 'assets/images/dia-dao-cu-chi.jpg'
          }
        ]
      },
      {
        num: 'Dải 4',
        id: 'th-d4',
        title: 'Mô hình 3D học sinh thực hiện trên không gian Web',
        subtitle: 'Khám phá mô hình 3D Chợ Bến Thành & Không gian văn hóa số',
        type: '3d-viewer',
        defaultModel: 'benthanh',
        models: ['benthanh', 'nharong']
      },
      {
        num: 'Dải 5',
        id: 'th-d5',
        title: 'Video / MV múa / Podcast & Ca khúc AI',
        subtitle: 'Âm nhạc, phóng sự phường xã và sáng tạo nghệ thuật đa phương tiện',
        type: 'media',
        items: [
          {
            kind: 'MV Múa',
            title: 'MV Múa: “Sài Gòn của tôi”',
            desc: 'Tiết mục múa đương đại kết hợp áo dài truyền thống do học sinh THPT dàn dựng.',
            duration: '05:18',
            sourceLabel: 'Nhúng YouTube',
            transcript: 'MV khắc họa nhịp sống năng động, nghĩa tình của Thành phố mang tên Bác.'
          },
          {
            kind: 'Video Dân ca',
            title: 'Video hát dân ca Bác Hồ (Phần 2 – Khúc tiếp nối)',
            desc: 'Phần tiếp nối làn điệu dân ca ca ngợi tình cảm của nhân dân miền Nam đối với Bác Hồ.',
            duration: '04:30',
            sourceLabel: 'Nhúng YouTube',
            transcript: '“Miền Nam nhớ mãi ơn Người…” – giai điệu sâu lắng vang lên giữa lòng thành phố trẻ.'
          },
          {
            kind: 'Podcast Thành phố',
            title: 'Podcast: Không gian văn hóa Hồ Chí Minh tại các phường TP.HCM',
            desc: 'Hành trình ghé thăm các điểm sinh hoạt văn hóa cộng đồng tại Xóm Chiếu, Tân Bình, Bến Thành, Củ Chi.',
            duration: '10:05',
            sourceLabel: 'Nhúng Google Drive',
            transcript: 'Ghi nhận những mô hình hay, cách làm sáng tạo đưa văn hóa Hồ Chí Minh đến gần hơn với người dân.'
          },
          {
            kind: 'Ca khúc AI',
            title: 'Bài hát do AI sáng tác: “Nhịp chạm Thành phố Bác”',
            desc: 'Giai điệu trẻ trung do học sinh phối hợp công cụ AI sáng tác dành riêng cho dự án CHẠM.',
            duration: '03:42',
            sourceLabel: 'Nhúng Audio / YouTube',
            transcript: 'Lời ca kết nối khát vọng tuổi trẻ THPT TP.HCM trong kỷ nguyên chuyển đổi số.'
          }
        ]
      },
      {
        num: 'Dải 6',
        id: 'th-d6',
        title: 'Góc sáng tác: Thơ & Đồ họa AI • Bài viết về Không gian văn hóa',
        subtitle: 'Cảm xúc tuổi trẻ trước diện mạo Thành phố Hồ Chí Minh',
        type: 'creative',
        items: [
          {
            tag: 'Thơ & Đồ họa AI',
            title: 'Thành phố bình minh',
            body: `Sông Sài Gòn soi bóng Bến Nhà Rồng,\nTàu metro lướt nhẹ giữa tầng không.\nTuổi trẻ chúng em mang theo lời Bác,\nDựng xây thành phố nghĩa tình, văn minh.`
          },
          {
            tag: 'Bài viết chuyên đề',
            title: 'Không gian văn hóa Hồ Chí Minh – Từ trang sách đến đời sống số',
            body: `Không gian văn hóa Hồ Chí Minh không chỉ nằm trong những phòng truyền thống, mà đang hiện diện sống động trên từng sản phẩm số do chính học sinh thiết kế: một mô hình 3D, một tấm poster xanh hay một podcast kể chuyện lịch sử.`
          }
        ]
      },
      {
        num: 'Dải 7',
        id: 'th-d7',
        title: 'Góc sưu tầm',
        subtitle: 'Các bài viết tiêu biểu về Thành phố mang tên Bác',
        type: 'collection',
        items: [
          { tag: 'Bài viết sưu tầm', title: 'Sài Gòn – TP.HCM: Dấu ấn những công trình thế kỷ', desc: 'Tổng hợp bài viết về sự chuyển mình của hạ tầng và văn hóa đô thị TP.HCM.' },
          { tag: 'Bài viết sưu tầm', title: 'Nét đẹp nghĩa tình người Thành phố', desc: 'Những câu chuyện tử tế, sẻ chia của người dân và học sinh Thành phố trong đời sống hằng ngày.' },
          { tag: 'Bài viết sưu tầm', title: 'Tuổi trẻ học đường với chuyển đổi số văn hóa', desc: 'Góc nhìn về việc ứng dụng công nghệ 3D và AI để bảo tồn di sản lịch sử.' }
        ]
      }
    ]
  },

  /* ========================================================================
     D2. PHÂN KHU KHÔNG GIAN VĂN HÓA TRƯỜNG EM (THPT NGUYỄN CHÍ THANH)
         & CÂU LẠC BỘ VĂN NGHỆ XUNG KÍCH (7 DẢI)
     ======================================================================== */
  khongGianTruongEm: {
    title: 'Không gian trường em – THPT Nguyễn Chí Thanh',
    heroBg: 'assets/images/nha-hat-tphcm.jpg',
    subtitle: 'Không gian văn hóa Hồ Chí Minh học đường & Câu lạc bộ Văn nghệ Xung kích (Số 1A Nguyễn Hiến Lê, Tân Bình, TP.HCM)',
    bands: [
      {
        num: 'Dải 1',
        id: 'te-d1',
        title: 'Lời giới thiệu Không gian văn hóa trường em',
        subtitle: 'Nơi khởi nguồn dự án CHẠM tại Trường THPT Nguyễn Chí Thanh',
        type: 'intro',
        content: {
          lead: 'Tọa lạc tại số 1A Nguyễn Hiến Lê, quận Tân Bình, TP. Hồ Chí Minh, Trường THPT Nguyễn Chí Thanh tự hào xây dựng Không gian văn hóa Hồ Chí Minh học đường kết hợp giữa trưng bày truyền thống (sách quý, bảng tin, tư liệu lịch sử) và chuyển đổi số (mã QR, kho học liệu số). Cùng với đó, Câu lạc bộ Văn nghệ Xung kích và hệ thống các CLB học sinh là nhịp cầu đưa tư tưởng, đạo đức và phong cách của Bác lan tỏa đầy sức trẻ qua âm nhạc, sân khấu và nghệ thuật.',
          points: [
            'Địa chỉ: Số 1A Nguyễn Hiến Lê, Phường 13 (Tân Bình), TP.HCM • Cổng thông tin: thptnguyenchithanh.hcm.edu.vn',
            'Lồng ghép học tập và làm theo lời Bác vào giờ sinh hoạt dưới cờ, Hội trại truyền thống, Lễ tri ân – trưởng thành và hoạt động CLB.'
          ]
        }
      },
      {
        num: 'Dải 2',
        id: 'te-d2',
        title: 'CLB Văn nghệ Xung kích & Các CLB đồng hành',
        subtitle: 'Hệ sinh thái phong trào Đoàn trường – Sáng tạo nghệ thuật và truyền thông số',
        type: 'study-quotes',
        quotes: [
          {
            text: '“Văn hóa nghệ thuật cũng là một mặt trận. Anh chị em là chiến sĩ trên mặt trận ấy.”',
            source: 'Chủ tịch Hồ Chí Minh – Thư gửi các họa sĩ nhân dịp triển lãm hội họa (1951)'
          }
        ],
        books: [
          {
            tag: 'Nòng cốt nghệ thuật',
            title: 'CLB Văn nghệ Xung kích THPT Nguyễn Chí Thanh',
            desc: 'Tập hợp các giọng hát, nhóm múa, nhạc cụ học đường; dàn dựng các tiết mục ca ngợi Đảng, Bác Hồ, quê hương đất nước trong các ngày lễ lớn và hội diễn cấp Thành phố.'
          },
          {
            tag: 'Đồng hành truyền thông',
            title: 'CLB Truyền thông NCC & CLB Nhiếp ảnh',
            desc: 'Ghi hình hậu trường, thiết kế ấn phẩm tuyên truyền Không gian văn hóa Hồ Chí Minh và vận hành các kênh số của dự án CHẠM.'
          },
          {
            tag: 'Học thuật & Sáng tạo',
            title: 'CLB Văn học – Nghệ thuật LAC & CLB STEM',
            desc: 'Biên soạn chuyên đề văn học Ngữ văn 12, tổ chức tọa đàm sách về Bác và ứng dụng công nghệ 3D, mã QR vào không gian truyền thống.'
          }
        ]
      },
      {
        num: 'Dải 3',
        id: 'te-d3',
        title: 'Hình ảnh Không gian văn hóa & Hoạt động học đường',
        subtitle: 'Dấu ấn sinh hoạt chính trị, thư viện số và sân khấu tuổi trẻ Nguyễn Chí Thanh',
        type: 'gallery',
        items: [
          {
            tag: 'Tư liệu học đường',
            title: 'Góc trưng bày Không gian văn hóa Hồ Chí Minh & Mã QR',
            desc: 'Học sinh tra cứu nhanh tiểu sử, lời dạy của Bác và tủ sách điện tử ngay tại khuôn viên trường qua hệ thống mã QR.',
            imgSrc: 'assets/images/chan-dung-bac-1946.jpg'
          },
          {
            tag: 'Chủ đề truyền thống',
            title: 'Hội diễn Văn nghệ Xung kích – Mừng Đảng, mừng Xuân',
            desc: 'Những tiết mục hát múa sử thi, hoạt cảnh lịch sử tái hiện hành trình từ Bến Nhà Rồng đến ngày Độc lập 2/9/1945.',
            imgSrc: 'assets/images/tuyen-ngon-1945.jpg'
          },
          {
            tag: 'Hành trình về nguồn',
            title: 'Hoạt động ngoại khóa tại các di tích Thành phố Bác',
            desc: 'Đoàn viên thanh niên trường tham quan, tìm hiểu lịch sử tại Bến Nhà Rồng, Dinh Độc Lập và Đền Bến Dược – Củ Chi.',
            imgSrc: 'assets/images/ben-nha-rong.jpg'
          }
        ]
      },
      {
        num: 'Dải 4',
        id: 'te-d4',
        title: 'Mô hình 3D do học sinh Nguyễn Chí Thanh thiết kế',
        subtitle: 'Sản phẩm kết hợp giữa CLB STEM và Không gian văn hóa trường em',
        type: '3d-viewer',
        defaultModel: 'nharong',
        models: ['nharong', 'langbac', 'benthanh']
      },
      {
        num: 'Dải 5',
        id: 'te-d5',
        title: 'Tiết mục Văn nghệ Xung kích & Podcast học đường',
        subtitle: 'Âm vang sân khấu tuổi trẻ THPT Nguyễn Chí Thanh',
        type: 'media',
        items: [
          {
            kind: 'Văn nghệ xung kích',
            title: 'Liên khúc: “Tuổi trẻ thế hệ Bác Hồ – Khát vọng Nguyễn Chí Thanh”',
            desc: 'Tiết mục hợp ca kết hợp múa phụ họa do Đội Văn nghệ Xung kích biểu diễn tại Lễ kỷ niệm ngày thành lập Đoàn 26/3.',
            duration: '06:15',
            sourceLabel: 'Kênh YouTube @chamtphcm',
            transcript: 'Giai điệu rộn ràng, hào hùng thể hiện nhiệt huyết xung kích của đoàn viên thanh niên Trường THPT Nguyễn Chí Thanh.'
          },
          {
            kind: 'Hoạt cảnh sân khấu',
            title: 'Hoạt cảnh: “Từ Bến Nhà Rồng đến mùa thu độc lập”',
            desc: 'Tác phẩm sân khấu hóa kết hợp lời bình và âm nhạc dân tộc do học sinh khối 11, 12 dàn dựng.',
            duration: '08:40',
            sourceLabel: 'Kênh YouTube @chamtphcm',
            transcript: 'Tái hiện khát vọng cứu nước của người thanh niên Nguyễn Tất Thành và khí thế ngày 2/9/1945.'
          },
          {
            kind: 'Podcast trường em',
            title: 'Radio Thanh Niên: Chuyện kể từ Không gian văn hóa trường em',
            desc: 'Phát thanh học đường giờ ra chơi chia sẻ những câu chuyện đẹp về tấm gương đạo đức Hồ Chí Minh.',
            duration: '05:50',
            sourceLabel: 'Spotify CHẠM',
            transcript: 'Chương trình phát thanh định kỳ hàng tuần kết nối thầy cô và học sinh toàn trường.'
          }
        ]
      },
      {
        num: 'Dải 6',
        id: 'te-d6',
        title: 'Góc sáng tác: Kịch bản, Thơ ca & Ca khúc học đường',
        subtitle: 'Tiếng lòng của học sinh Nguyễn Chí Thanh gửi vào nghệ thuật',
        type: 'creative',
        items: [
          {
            tag: 'Thơ học đường',
            title: 'Dưới mái trường mang tên Người chiến sĩ',
            body: `Một sớm thu về trên phố Nguyễn Hiến Lê,\nNắng rọi hàng cây, rộn rã tiếng ve.\nTrang sách mở ra ngời sáng lời Bác dạy,\nVăn nghệ ngân vang khát vọng tuổi trẻ về.`
          },
          {
            tag: 'Kịch bản xung kích',
            title: 'Thông điệp sân khấu: “Sống đẹp mỗi ngày”',
            body: `Không gian văn hóa Hồ Chí Minh tại trường học không chỉ là những bức ảnh trên tường, mà là nụ cười lễ phép nơi cổng trường, là bàn tay nhặt rác giữ sân trường xanh, là những buổi tập văn nghệ say mê để lan tỏa điều tử tế.`
          }
        ]
      },
      {
        num: 'Dải 7',
        id: 'te-d7',
        title: 'Góc sưu tầm & Kết nối CLB trường em',
        subtitle: 'Tư liệu truyền thống và thông tin tham gia sinh hoạt CLB',
        type: 'collection',
        items: [
          { tag: 'Cổng thông tin', title: 'Website Trường THPT Nguyễn Chí Thanh', desc: 'Truy cập thptnguyenchithanh.hcm.edu.vn để theo dõi chuyên mục Không gian văn hóa Hồ Chí Minh và tin tức Đoàn trường.' },
          { tag: 'Tuyển thành viên', title: 'Đăng ký CLB Văn nghệ Xung kích', desc: 'Mở đơn đầu mỗi năm học dành cho học sinh yêu thích ca hát, múa, dẫn chương trình, chơi nhạc cụ và biên đạo.' },
          { tag: 'Lưu trữ số', title: 'Kỷ yếu văn nghệ & Hội trại truyền thống', desc: 'Sưu tầm hình ảnh, kịch bản và bản thu âm các mùa hội diễn văn nghệ của học sinh qua các thế hệ.' }
        ]
      }
    ]
  },

  /* ========================================================================
     G. PHÂN KHU ĐIỂM CHẠM THÀNH PHỐ BÁC (BẢN ĐỒ 5 PHƯỜNG/ĐỊA BÀN)
     ======================================================================== */
  touchpoints: [
    {
      id: 'xom-chieu',
      name: 'Xóm Chiếu',
      district: 'Quận 4 • Cảng Sài Gòn – Bến Nhà Rồng',
      imgSrc: 'assets/images/ben-nha-rong.jpg',
      coords: { x: 350, y: 318 },
      badge: 'Điểm chạm Khởi nguồn (1911)',
      summary: 'Vùng đất ven sông Sài Gòn gắn liền với lịch sử cảng biển và dấu mốc ngày 5/6/1911, khi người thanh niên Nguyễn Tất Thành rời Bến Nhà Rồng ra đi tìm đường cứu nước.',
      knowledge: [
        'Di tích tiêu biểu: Bảo tàng Hồ Chí Minh – Chi nhánh TP.HCM (Bến Nhà Rồng), khu vực cảng Xóm Chiếu lịch sử.',
        'Tri thức văn hóa: Nơi hội tụ đời sống lao động cần cù, nghĩa tình của cư dân ven sông Sài Gòn – Kênh Tẻ.',
        'Không gian văn hóa HCM tại phường: Tổ chức sinh hoạt chuyên đề, triển lãm ảnh “Theo dấu chân Người” cho học sinh.'
      ],
      modelKey: 'nharong'
    },
    {
      id: 'tan-binh',
      name: 'Tân Bình',
      district: 'Quận Tân Bình • Trường THPT Nguyễn Chí Thanh',
      imgSrc: 'assets/images/chan-dung-bac-1946.jpg',
      coords: { x: 255, y: 215 },
      badge: 'Điểm chạm Sáng tạo Học đường',
      summary: 'Nơi khởi xướng dự án website CHẠM từ thầy và trò Trường THPT Nguyễn Chí Thanh, kết nối truyền thống hiếu học với công nghệ số và không gian văn hóa Hồ Chí Minh.',
      knowledge: [
        'Điểm nhấn giáo dục: Không gian văn hóa Hồ Chí Minh học đường với thư viện số, tranh vẽ và podcast học sinh.',
        'Tri thức địa phương: Cửa ngõ hàng không Tân Sơn Nhất năng động, gắn với truyền thống đấu tranh kiên cường của quân dân Tân Bình.',
        'Hoạt động nổi bật: Sáng tác thơ văn, làm mô hình 3D di tích và lan tỏa văn hóa đọc.'
      ],
      modelKey: 'langbac'
    },
    {
      id: 'sai-gon',
      name: 'Sài Gòn',
      district: 'Trung tâm Thành phố • Phố đi bộ Nguyễn Huệ',
      imgSrc: 'assets/images/tuong-dai-bac-hcm.jpg',
      coords: { x: 335, y: 255 },
      badge: 'Điểm chạm Trái tim Đô thị',
      summary: 'Khu vực trung tâm hành chính – văn hóa lâu đời với Tượng đài Chủ tịch Hồ Chí Minh trước trụ sở UBND Thành phố, Dinh Độc Lập, Nhà hát Thành phố và Bưu điện Trung tâm.',
      knowledge: [
        'Biểu tượng: Tượng đài Chủ tịch Hồ Chí Minh trên phố đi bộ Nguyễn Huệ – điểm hẹn văn hóa của nhân dân và du khách.',
        'Tri thức kiến trúc: Sự giao thoa giữa kiến trúc di sản hơn trăm năm tuổi và nhịp sống hiện đại bên bờ sông Sài Gòn.',
        'Thông điệp trẻ: Giữ gìn cảnh quan xanh – sạch – đẹp, ứng xử văn minh nơi công cộng.'
      ],
      modelKey: 'nharong'
    },
    {
      id: 'ben-thanh',
      name: 'Bến Thành',
      district: 'Quận 1 • Biểu tượng giao thương & Metro số 1',
      imgSrc: 'assets/images/ben-thanh.jpg',
      coords: { x: 300, y: 272 },
      badge: 'Điểm chạm Di sản & Kết nối',
      summary: 'Chợ Bến Thành với tháp đồng hồ cửa Nam mang tính biểu tượng suốt hơn một thế kỷ, nay kết nối trực tiếp với nhà ga trung tâm tuyến Metro số 1 hiện đại.',
      knowledge: [
        'Di sản văn hóa: Tháp đồng hồ Chợ Bến Thành – chứng nhân lịch sử qua bao thăng trầm của Sài Gòn – TP.HCM.',
        'Bước chuyển mình: Ga ngầm Bến Thành mở ra kỷ nguyên giao thông xanh, văn minh cho đô thị hiện đại.',
        'Mô hình học sinh: Được học sinh tái hiện thành mô hình 3D tương tác ngay trên website CHẠM.'
      ],
      modelKey: 'benthanh'
    },
    {
      id: 'cu-chi',
      name: 'Củ Chi',
      district: 'Huyện Củ Chi • Đất thép thành đồng',
      imgSrc: 'assets/images/den-ben-duoc.jpg',
      coords: { x: 145, y: 110 },
      badge: 'Điểm chạm Anh hùng',
      summary: 'Vùng đất anh hùng với hệ thống Địa đạo Củ Chi kỳ vĩ và Đền Tưởng niệm Liệt sĩ Bến Dược – nơi khắc ghi ý chí quật cường và lòng yêu nước bất khuất.',
      knowledge: [
        'Di tích quốc gia đặc biệt: Địa đạo Củ Chi – minh chứng cho trí tuệ và sức sáng tạo phi thường trong kháng chiến.',
        'Đền Bến Dược: Công trình văn hóa tâm linh tri ân các anh hùng liệt sĩ và Chủ tịch Hồ Chí Minh.',
        'Giáo dục truyền thống: Hành trình về nguồn giúp học sinh THPT trân trọng giá trị hòa bình hôm nay.'
      ],
      modelKey: 'langbac'
    }
  ],

  /* ========================================================================
     E. PHÂN KHU KẾT NỐI VÀ GỬI BÀI
     ======================================================================== */
  quizQuestions: [
    {
      q: 'Ngày 5/6/1911, người thanh niên Nguyễn Tất Thành đã rời Bến Nhà Rồng ra đi tìm đường cứu nước trên con tàu nào?',
      options: [
        'Amiral Latouche-Tréville',
        'Bình Định Maru',
        'La Marseillaise',
        'Cité de Saigon'
      ],
      answer: 0,
      explain: 'Ngày 5/6/1911, với tên gọi Văn Ba, Bác Hồ đã lên tàu Amiral Latouche-Tréville rời cảng Sài Gòn (Bến Nhà Rồng).'
    },
    {
      q: 'Câu thơ “Trăng lồng cổ thụ bóng lồng hoa” trích trong bài thơ nào của Chủ tịch Hồ Chí Minh?',
      options: ['Ngắm trăng', 'Cảnh khuya', 'Mộ (Chiều tối)', 'Rằm tháng giêng'],
      answer: 1,
      explain: 'Đây là câu thơ thứ hai trong bài “Cảnh khuya” được Bác sáng tác năm 1947 tại chiến khu Việt Bắc.'
    },
    {
      q: 'Chủ tịch Hồ Chí Minh đọc bản “Tuyên ngôn độc lập” vào thời gian và địa điểm nào?',
      options: [
        '19/8/1945 tại Nhà hát Lớn Hà Nội',
        '2/9/1945 tại Quảng trường Ba Đình, Hà Nội',
        '30/4/1975 tại Dinh Độc Lập',
        '5/6/1911 tại Bến Nhà Rồng'
      ],
      answer: 1,
      explain: 'Ngày 2/9/1945, tại Quảng trường Ba Đình (Hà Nội), Chủ tịch Hồ Chí Minh đã đọc Tuyên ngôn Độc lập.'
    },
    {
      q: 'Trong 5 điểm chạm của bản đồ CHẠM, địa bàn nào gắn với “Đất thép thành đồng” và Đền Bến Dược?',
      options: ['Xóm Chiếu', 'Tân Bình', 'Bến Thành', 'Củ Chi'],
      answer: 3,
      explain: 'Củ Chi là vùng “Đất thép thành đồng” với Địa đạo Củ Chi và Đền Tưởng niệm Liệt sĩ Bến Dược.'
    },
    {
      q: 'Dự án website CHẠM được khởi xướng từ ngôi trường THPT nào tại Thành phố Hồ Chí Minh?',
      options: [
        'Trường THPT Nguyễn Chí Thanh',
        'Trường THPT Lê Hồng Phong',
        'Trường THPT Gia Định',
        'Trường THPT Trưng Vương'
      ],
      answer: 0,
      explain: 'Dự án CHẠM được khởi xướng từ Trường THPT Nguyễn Chí Thanh, kết nối học sinh THPT toàn Thành phố.'
    }
  ],

  initialReflections: [
    {
      author: 'Minh Anh – 12A1, THPT Nguyễn Chí Thanh',
      date: '20/12/2026',
      text: 'Khi tự tay dựng mô hình 3D Bến Nhà Rồng cho website CHẠM, mình cảm nhận rõ hơn sự giao thoa giữa lịch sử và công nghệ. Mong các bạn học sinh khắp TP.HCM sẽ cùng đóng góp thêm nhiều bài viết hay!'
    },
    {
      author: 'Gia Bảo – 11A4, THPT Nguyễn Chí Thanh',
      date: '22/12/2026',
      text: 'Kho học liệu số Ngữ văn 12 kết hợp tranh AI giúp mình nhớ rất lâu các chi tiết nghệ thuật trong “Mộ” và “Cảnh khuya”. Giao diện vàng đồng giấy gió nhìn vừa trang nhã vừa ấm áp.'
    },
    {
      author: 'Thảo Vy – CLB Văn học trẻ TP.HCM',
      date: '25/12/2026',
      text: 'Bản đồ điểm chạm 5 phường/địa bàn rất thú vị! Đặc biệt là phần tri thức về Xóm Chiếu và Bến Thành gắn với tuyến Metro mới.'
    }
  ]
};
