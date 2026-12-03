const EXAM = {
  "number": "12",
  "school": "Trực Hùng",
  "sections": [
    {
      "letter": "A",
      "name": "LISTENING",
      "title": "A. LISTENING (2.0 POINTS)",
      "tasks": [
        {
          "title": "<b>Listen and tick true (T) or false (F) to the statement: (1,0 P)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 1,
              "label": "1",
              "section": "A",
              "type": "tf",
              "prompt": "Mai sometimes has lessons online",
              "keys": [
                "A"
              ],
              "official": "T",
              "weight": 20,
              "options": [
                "True",
                "False"
              ],
              "labels": [
                "T",
                "F"
              ],
              "issue": "Nguồn chấm T, nhưng transcript nói “every day” trong khi câu hỏi dùng “sometimes”. Tạm loại khỏi điểm chấm.",
              "pending": true,
              "translation": "Mai thỉnh thoảng học trực tuyến.",
              "note": "Transcript nói Mai vẫn học trực tuyến mỗi ngày. “Sometimes” và “every day” gây cách hiểu khác nhau trong câu đúng/sai.",
              "quote": "We still have lessons online every day, but this morning when we were studying, the power went off suddenly."
            },
            {
              "id": 2,
              "label": "2",
              "section": "A",
              "type": "tf",
              "prompt": "Modern technology never causes us problems.",
              "keys": [
                "B"
              ],
              "official": "T",
              "weight": 20,
              "options": [
                "True",
                "False"
              ],
              "labels": [
                "T",
                "F"
              ],
              "issue": "“Sometimes causes us problems” trái với “never”.",
              "translation": "Công nghệ hiện đại không bao giờ gây phiền toái.",
              "note": "Never phủ định hoàn toàn. Chris nói công nghệ đôi khi gây vấn đề.",
              "quote": "Modern technology sometimes causes us problems."
            },
            {
              "id": 3,
              "label": "3",
              "section": "A",
              "type": "tf",
              "prompt": "Chris enjoys studying online as it's convenient.",
              "keys": [
                "A"
              ],
              "official": "F",
              "weight": 20,
              "options": [
                "True",
                "False"
              ],
              "labels": [
                "T",
                "F"
              ],
              "issue": "Chris nói cậu thích học trực tuyến vì tiện lợi và thoải mái.",
              "translation": "Chris thích học trực tuyến vì tiện lợi.",
              "note": "Chris dùng convenient và comfortable để giải thích.",
              "quote": "- Well, yes, it's convenient and comfortable."
            },
            {
              "id": 4,
              "label": "4",
              "section": "A",
              "type": "tf",
              "prompt": "Mai says it's hard to concentrate when learning online.",
              "keys": [
                "A"
              ],
              "official": "T",
              "weight": 20,
              "options": [
                "True",
                "False"
              ],
              "labels": [
                "T",
                "F"
              ],
              "translation": "Mai nói khó tập trung khi học trực tuyến.",
              "note": "Difficult to concentrate nghĩa là khó tập trung.",
              "quote": "- But it's difficult to concentrate and I still want to go to class."
            },
            {
              "id": 5,
              "label": "5",
              "section": "A",
              "type": "tf",
              "prompt": "Improving friendship is one of the benefits of technology",
              "keys": [
                "A"
              ],
              "official": "F",
              "weight": 20,
              "options": [
                "True",
                "False"
              ],
              "labels": [
                "T",
                "F"
              ],
              "issue": "Transcript nêu việc công nghệ cải thiện tình bạn.",
              "translation": "Cải thiện tình bạn là một lợi ích của công nghệ.",
              "note": "Giữ liên lạc với người ở xa dễ hơn giúp cải thiện tình bạn.",
              "quote": "- And it improves our friendship because it's easy to keep in touch with people living far away."
            }
          ],
          "truthTable": true,
          "audio": [
            "de-12/listening.mp3",
            [
              [
                [],
                "- Hi Mai, how's everything?"
              ],
              [
                [],
                "- Not bad."
              ],
              [
                [
                  "1"
                ],
                "We still have lessons online every day, but this morning when we were studying, the power went off suddenly."
              ],
              [
                [],
                "- Really?"
              ],
              [
                [
                  "2"
                ],
                "Modern technology sometimes causes us problems."
              ],
              [
                [],
                "- Yeah, by the way, do you like studying online?"
              ],
              [
                [
                  "3"
                ],
                "- Well, yes, it's convenient and comfortable."
              ],
              [
                [],
                "You don't have to get up early and get dressed for class."
              ],
              [
                [
                  "4"
                ],
                "- But it's difficult to concentrate and I still want to go to class."
              ],
              [
                [],
                "I want real interaction with my teachers and friends."
              ],
              [
                [],
                "- Yeah, and learning online all day long causes us headaches and sore eyes."
              ],
              [
                [],
                "- Sure."
              ],
              [
                [],
                "And do you think that modern technology is greatly changing our lifestyle?"
              ],
              [
                [],
                "- Yeah, technology changes the way we communicate with others."
              ],
              [
                [
                  "5"
                ],
                "- And it improves our friendship because it's easy to keep in touch with people living far away."
              ],
              [
                [],
                "- Certainly."
              ],
              [
                [],
                "- Technology is also changing how we live"
              ]
            ],
            "Tệp nghe gốc gồm cả hai Task. Trình phát giới hạn đúng đoạn của Task này.",
            {
              "end": 175.5
            }
          ]
        },
        {
          "title": "<b>Part 2. Listen to a passage about five- colour sticky rice and fill in each blank with ONE word. You will listen TWICE. (1.0 p)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 6,
              "label": "6",
              "section": "A",
              "type": "gap",
              "prompt": "The five-coloured sticky rice is made by ethnic minorities in the _________ mountainous regions.",
              "keys": [
                "northern"
              ],
              "official": "northern",
              "weight": 20,
              "translation": "Xôi ngũ sắc do các dân tộc thiểu số vùng núi phía Bắc làm.",
              "note": "Northern bổ nghĩa cho mountainous regions.",
              "quote": "Five - colored sticky rice is an important traditional dish of many ethnic minorities in the northern mountainous regions."
            },
            {
              "id": 7,
              "label": "7",
              "section": "A",
              "type": "gap",
              "prompt": "The things that create the colors are not chemicals but <u>__________</u> roots and leaves",
              "keys": [
                "natural"
              ],
              "official": "natural",
              "weight": 20,
              "translation": "Màu sắc được tạo bằng rễ và lá cây tự nhiên.",
              "note": "Natural đứng trước roots and leaves. Đoạn nghe đối chiếu chúng với hóa chất.",
              "quote": "The things that create the colors are not chemicals but natural roots and leaves."
            },
            {
              "id": 8,
              "label": "8",
              "section": "A",
              "type": "gap",
              "prompt": "The __________ color symbolizes metal.",
              "keys": [
                "white"
              ],
              "official": "white",
              "weight": 20,
              "translation": "Màu trắng tượng trưng cho kim loại.",
              "note": "White is metal là sự tương ứng được nêu trực tiếp.",
              "quote": "The five colors of the dish represent 5 elements of life according to Vietnamese beliefs: yellow is earth , red is five, green is plants, white is metal, and purple or black is water."
            },
            {
              "id": 9,
              "label": "9",
              "section": "A",
              "type": "gap",
              "prompt": "They believe that the elements create harmony between heaven and. ________.",
              "keys": [
                "earth"
              ],
              "official": "earth",
              "weight": 20,
              "translation": "Các yếu tố tạo ra sự hài hòa giữa trời và đất.",
              "note": "Heaven and earth nghĩa là trời và đất.",
              "quote": "People believe that these five elements create harmony between heaven and earth."
            },
            {
              "id": 10,
              "label": "10",
              "section": "A",
              "type": "gap",
              "prompt": "Five- colored sticky rice is usually made and enjoyed at ____________ .",
              "keys": [
                "Tet"
              ],
              "official": "Tet",
              "weight": 20,
              "translation": "Xôi ngũ sắc thường được làm và thưởng thức vào dịp Tết.",
              "note": "Tet đứng ngay sau at trong đoạn nghe.",
              "quote": "Five- colored sticky rice is usually made and enjoyed at Tet,  in festivals and ceremonies, on special occasions, and whenever the family has guests."
            }
          ],
          "audio": [
            "de-12/listening.mp3",
            [
              [
                [
                  "6"
                ],
                "Five - colored sticky rice is an important traditional dish of many ethnic minorities in the northern mountainous regions."
              ],
              [
                [],
                "People call the dish five- colored sticky rice because it has five colors: red, yellow, green, purple and white."
              ],
              [
                [
                  "7"
                ],
                "The things that create the colors are not chemicals but natural roots and leaves."
              ],
              [
                [
                  "8"
                ],
                "The five colors of the dish represent 5 elements of life according to Vietnamese beliefs: yellow is earth , red is five, green is plants, white is metal, and purple or black is water."
              ],
              [
                [
                  "9"
                ],
                "People believe that these five elements create harmony between heaven and earth."
              ],
              [
                [
                  "10"
                ],
                "Five- colored sticky rice is usually made and enjoyed at Tet,  in festivals and ceremonies, on special occasions, and whenever the family has guests."
              ]
            ],
            "Lời dẫn trong MP3 nói chọn đáp án; đề Word yêu cầu điền từ. Nội dung bài nghe khớp phần xôi ngũ sắc.",
            {
              "start": 175.5
            }
          ]
        }
      ],
      "lead": [
        "<b><i>Hướng dẫn phần nghe:</i></b>",
        "- Nội dung nghe gồm 2 bài, mỗi bài học sinh được nghe 2 lần, đĩa CD tự chạy 2 lần."
      ]
    },
    {
      "letter": "B",
      "name": "VOCABULARY AND GRAMMAR",
      "title": "B. VOCABULARY AND GRAMMAR (3.0 POINTS)",
      "tasks": [
        {
          "title": "<b>I. Choose the best answer to complete the sentence or do the task as directed by circling A, B, C or D. (2.0 p)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 11,
              "label": "11",
              "section": "B",
              "type": "choice",
              "prompt": "<i>Choose the word whose underlined part is pronounced differently</i>.",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "p<u>a</u>ddy",
                "teen<u>a</u>ger",
                "c<u>a</u>mel",
                "c<u>a</u>ttle"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "pronunciation": true,
              "translation": "Chọn từ có chữ a được gạch chân đọc khác.",
              "note": "A trong teenager đọc /eɪ/. Paddy, camel và cattle có /æ/."
            },
            {
              "id": 12,
              "label": "12",
              "section": "B",
              "type": "choice",
              "prompt": "<i>Choose the word whose underlined part is pronounced differently</i>.",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "options": [
                "webs<u>i</u>te",
                "v<u>i</u>llage",
                "p<u>i</u>cture",
                "h<u>i</u>lltop"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "pronunciation": true,
              "translation": "Chọn từ có chữ i được gạch chân đọc khác.",
              "note": "I trong website đọc /aɪ/. Village, picture và hilltop có /ɪ/."
            },
            {
              "id": 13,
              "label": "13",
              "section": "B",
              "type": "choice",
              "prompt": "<i>Choose the word whose underline part is pronounced differently from the rest.</i>",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "dislike",
                "detest",
                "fancy",
                "prefer"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "issue": "Đề ghi phát âm nhưng không có phần gạch chân. Đáp án C khớp với dạng bài trọng âm: fancy nhấn âm đầu.",
              "translation": "Chọn từ có trọng âm khác theo nhóm từ đã cho.",
              "note": "Fancy nhấn âm đầu. Dislike, detest và prefer nhấn âm hai."
            },
            {
              "id": 14,
              "label": "14",
              "section": "B",
              "type": "choice",
              "prompt": "The Internet allows us to communicate ______ friends from different parts of the world.",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "to",
                "with",
                "for",
                "of"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Internet cho phép liên lạc với bạn bè khắp thế giới.",
              "note": "Communicate with + người nghĩa là giao tiếp hoặc liên lạc với ai."
            },
            {
              "id": 15,
              "label": "15",
              "section": "B",
              "type": "choice",
              "prompt": "Sunny sings the song _____ than Jessie does.",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "more well",
                "better",
                "more good",
                "best"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Sunny hát bài này hay hơn Jessie.",
              "note": "Better là so sánh hơn bất quy tắc của well. Best là dạng so sánh nhất."
            },
            {
              "id": 16,
              "label": "16",
              "section": "B",
              "type": "choice",
              "prompt": "To meet her parents’_____, she spends five hours practising the piano everyday.",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "meeting",
                "hopeless",
                "expectations",
                "wishes"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Để đáp ứng kỳ vọng của bố mẹ, cô ấy luyện piano năm giờ mỗi ngày.",
              "note": "Meet someone’s expectations là đáp ứng kỳ vọng của ai."
            },
            {
              "id": 17,
              "label": "17",
              "section": "B",
              "type": "choice",
              "prompt": "Ann is very sensitive; ______ you shouldn't comment on his new shoes.",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "but",
                "therefore",
                "however",
                "so"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "issue": "Chấm B theo quan hệ nguyên nhân–kết quả. “So” cũng diễn tả kết quả nhưng dấu chấm phẩy trước liên từ không phù hợp với cấu trúc chuẩn.",
              "translation": "Ann rất nhạy cảm, vì vậy bạn không nên bình luận về đôi giày mới.",
              "note": "Therefore biểu thị hệ quả sau dấu chấm phẩy."
            },
            {
              "id": 18,
              "label": "18",
              "section": "B",
              "type": "choice",
              "prompt": "<b>. </b>A boy is ______ the buffalo in the rice field.",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "playing",
                "fighting",
                "herding",
                "running"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Một cậu bé đang chăn trâu ngoài ruộng.",
              "note": "Herd nghĩa là chăn hoặc lùa gia súc. Run không mang nghĩa đó."
            },
            {
              "id": 19,
              "label": "19",
              "section": "B",
              "type": "choice",
              "prompt": "How _____ ethnic groups in Viet Nam do you know?",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "much",
                "many",
                "often",
                "tall"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Bạn biết bao nhiêu dân tộc ở Việt Nam?",
              "note": "How many dùng trước ethnic groups đếm được số nhiều."
            },
            {
              "id": 20,
              "label": "20",
              "section": "B",
              "type": "choice",
              "prompt": "<b>. </b>Nga invites Hoa to hang out with her.\n- <b>Nga</b> : Would you like to hang out with me?\n- <b>Hoa</b> : “______”",
              "keys": [
                "D"
              ],
              "official": "D",
              "weight": 20,
              "options": [
                "Yes, I’d like",
                "No, I don’t like",
                "Never mind",
                "Yes, I’d love to"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Nga rủ Hoa đi chơi. Hoa vui vẻ đồng ý.",
              "note": "Yes, I’d love to là câu nhận lời tự nhiên sau Would you like to …?"
            }
          ]
        },
        {
          "title": "<b>II. Circle the letter A, B, C or D to indicate the underlined part that needs correction in each of the following questions. (0.4 point)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 21,
              "label": "21",
              "section": "B",
              "type": "choice",
              "prompt": "My <u>father</u> <u>drives</u> more <u>careful</u> than <u>my</u> brother.",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "father",
                "drives",
                "careful",
                "my"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Bố tôi lái xe cẩn thận hơn anh hoặc em trai tôi.",
              "note": "Drives cần trạng từ. Sửa more careful thành more carefully."
            },
            {
              "id": 22,
              "label": "22",
              "section": "B",
              "type": "choice",
              "prompt": "I <u>like</u> reading books, <u>listening</u> to music, and <u>draw</u> in <u>my</u> free time.",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "like",
                "listening",
                "draw",
                "my"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Lúc rảnh tôi thích đọc sách, nghe nhạc và vẽ.",
              "note": "Ba hoạt động phải song song: reading, listening và drawing."
            }
          ]
        },
        {
          "title": "<b>III. Give the correct form of the verbs. (0.6 point)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 23,
              "label": "23",
              "section": "B",
              "type": "gap",
              "prompt": "Minh (fancy) ____________ hanging out with his friends when he was small.",
              "keys": [
                "fancied"
              ],
              "official": "fancied",
              "weight": 20,
              "translation": "Minh thích đi chơi với bạn khi còn nhỏ.",
              "note": "When he was small báo quá khứ. Fancy đổi y thành i trước -ed."
            },
            {
              "id": 24,
              "label": "24",
              "section": "B",
              "type": "gap",
              "prompt": "Mai Anh (not go) ________________ to the cinema with us next Sunday.",
              "keys": [
                "won’t go",
                "will not go",
                "isn't going",
                "is not going",
                "isn't going to go",
                "is not going to go"
              ],
              "official": "won’t go",
              "weight": 20,
              "translation": "Chủ nhật tới Mai Anh sẽ không đi xem phim cùng chúng tôi.",
              "note": "Có thể dùng won’t go hoặc dạng phủ định của be going to cho dự định."
            },
            {
              "id": 25,
              "label": "25",
              "section": "B",
              "type": "gap",
              "prompt": "My classmates fancy (do) ____________ puzzles",
              "keys": [
                "doing"
              ],
              "official": "doing",
              "weight": 20,
              "translation": "Các bạn cùng lớp tôi thích giải câu đố.",
              "note": "Fancy + V-ing. Do puzzles nghĩa là giải câu đố."
            }
          ]
        }
      ],
      "lead": []
    },
    {
      "letter": "C",
      "name": "READING COMPREHENSION",
      "title": "C. READING COMPREHENSION (2.4 POINTS)",
      "tasks": [
        {
          "title": "<b>I. Choose the best answer (A, B, C or D) for the following picture. (0.2 p)</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 26,
              "label": "26",
              "section": "C",
              "type": "choice",
              "prompt": "<b>: </b>What does the sign say?",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "images": [
                "image1.png"
              ],
              "options": [
                "You should plant new trees.",
                "You should not cut certain plants.",
                "You should use heavy machinery.",
                "You should not dig in this area."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "imageAlt": "Biển có các hình bị gạch chéo và dòng chữ Invasive plant species. DO NOT CUT.",
              "translation": "Biển báo yêu cầu không cắt loại cây được chỉ định.",
              "note": "Do not cut là mệnh lệnh cấm cắt. Biển chỉ rõ đối tượng là loài thực vật xâm lấn."
            }
          ]
        },
        {
          "title": "<b>II.</b> <b>Read the passage and circle the letter A, B, C or D to indicate the correct word or phrase that best fits each of the numbered blanks. (1.0 p)</b>",
          "passage": [
            "Spring is a time when there are many festivals in our country. Among them, Hoa",
            "Ban Festival is <b>(27) </b>_______ most beautiful and interesting, and it takes place in Lai Chau. It is typical of the custom life of the Thai people. In the second lunar <b>(28) </b>_______ of the year, when it gets warmer and <i>hoa ban </i>– a kind of beautiful flower in the northwest",
            "mountainous area-blossoms, Hoa Ban Festival is celebrated. This <b>(29) </b>_______ a great time for everyone, especially for boys and girls. The boy picks the most beautiful flower and gives it to <b>(30) </b>_______ girlfriend. This is not only a time for love but also for the Thai people to pray for good crops, <b>(31) </b>_______ happiness, and express their special thanks to the Gods and ancestors. The festival is always full of songs and prayers."
          ],
          "example": [],
          "questions": [
            {
              "id": 27,
              "label": "27",
              "section": "C",
              "type": "choice",
              "prompt": "",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "options": [
                "the",
                "than",
                "then",
                "theme"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Lễ hội Hoa Ban được mô tả là lễ hội đẹp và thú vị nhất.",
              "note": "Dùng the trước most beautiful and interesting.",
              "quote": "Ban Festival is (27) _______ most beautiful and interesting, and it takes place in Lai Chau.",
              "readingContext": "Ban Festival is (27) _______ most beautiful and interesting, and it takes place in Lai Chau."
            },
            {
              "id": 28,
              "label": "28",
              "section": "C",
              "type": "choice",
              "prompt": "",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "day",
                "week",
                "month",
                "year"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Lễ hội diễn ra vào tháng Hai âm lịch.",
              "note": "The second lunar month chỉ tháng thứ hai theo âm lịch.",
              "quote": "In the second lunar (28) _______ of the year, when it gets warmer and hoa ban – a kind of beautiful flower in the northwest",
              "readingContext": "In the second lunar (28) _______ of the year, when it gets warmer and hoa ban – a kind of beautiful flower in the northwest"
            },
            {
              "id": 29,
              "label": "29",
              "section": "C",
              "type": "choice",
              "prompt": "",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "was",
                "is",
                "are",
                "were"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Đó là dịp vui cho mọi người, nhất là các bạn trẻ.",
              "note": "This là số ít. Đoạn miêu tả lễ hội nói chung ở hiện tại nên dùng is.",
              "quote": "This (29) _______ a great time for everyone, especially for boys and girls.",
              "readingContext": "This (29) _______ a great time for everyone, especially for boys and girls."
            },
            {
              "id": 30,
              "label": "30",
              "section": "C",
              "type": "choice",
              "prompt": "",
              "keys": [
                "D"
              ],
              "official": "D",
              "weight": 20,
              "options": [
                "her",
                "my",
                "our",
                "his"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Cậu bé hái bông hoa đẹp nhất tặng bạn gái mình.",
              "note": "His chỉ người sở hữu là the boy.",
              "quote": "The boy picks the most beautiful flower and gives it to (30) _______ girlfriend.",
              "readingContext": "The boy picks the most beautiful flower and gives it to (30) _______ girlfriend."
            },
            {
              "id": 31,
              "label": "31",
              "section": "C",
              "type": "choice",
              "prompt": "",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "options": [
                "for",
                "with",
                "to",
                "about"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Người Thái cầu mùa màng tốt và hạnh phúc.",
              "note": "Pray for nghĩa là cầu mong. For được lặp trước happiness theo cấu trúc song song.",
              "quote": "This is not only a time for love but also for the Thai people to pray for good crops, (31) _______ happiness, and express their special thanks to the Gods and ancestors.",
              "readingContext": "This is not only a time for love but also for the Thai people to pray for good crops, (31) _______ happiness, and express their special thanks to the Gods and ancestors."
            }
          ]
        },
        {
          "title": "<b>III. Read the passage and choose the best answer. (1.2 p)</b>",
          "passage": [
            "Mike has a busy and active life. He does well at school and <b>participates</b> in many clubs like basketball and chess clubs. He is also a member of the school community projects, where he connects with other teens and learns new skills. He has many classes, but he can still manage his schoolwork well. Mike is also an active member of his class forum. He and his friends upload pictures and videos about their class activities. <b>They</b> also discuss homework, their problems and how to deal with pressure from parents, friends, and schoolwork. The most common problem they discuss is how to deal with bully. In his free time, Mike enjoys listening to music and watching science videos. He often spends weekends with his family or helps his little brother with homework. Sometimes he joins his friends to play football in the park. Mike believes that being active helps him stay healthy and happy. He always tries to balance study and fun because he wants to have a successful and meaningful life."
          ],
          "example": [],
          "questions": [
            {
              "id": 32,
              "label": "32",
              "section": "C",
              "type": "choice",
              "prompt": "What is the main idea of the passage?",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "Mike likes to play computer games in his free time.",
                "Mike is a lazy student who dislikes studying.",
                "Mike has an active life and knows how to balance study and fun.",
                "Mike only focuses on schoolwork and never joins clubs."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Ý chính là Mike sống năng động và biết cân bằng việc học với giải trí.",
              "note": "Đoạn liệt kê các hoạt động học, câu lạc bộ và việc dành thời gian cho gia đình.",
              "quote": "He always tries to balance study and fun because he wants to have a successful and meaningful life."
            },
            {
              "id": 33,
              "label": "33",
              "section": "C",
              "type": "choice",
              "prompt": "What does Mike do in the school community projects?",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "options": [
                "He learns new skills and connects with other teens.",
                "He plays football with his friends.",
                "He teaches younger students.",
                "He studies science and math."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Mike làm gì trong các dự án cộng đồng? Gặp gỡ các bạn tuổi teen và học kỹ năng mới.",
              "note": "Connects và learns xuất hiện trực tiếp ở câu nói về dự án.",
              "quote": "He is also a member of the school community projects, where he connects with other teens and learns new skills."
            },
            {
              "id": 34,
              "label": "34",
              "section": "C",
              "type": "choice",
              "prompt": "The word “<b>participates</b>” in paragraph 1 is closest in meaning to",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "enjoys",
                "joins",
                "organizses",
                "leads"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Participates gần nghĩa với joins: tham gia.",
              "note": "Participate in a club tương ứng với join a club.",
              "quote": "He does well at school and participates in many clubs like basketball and chess clubs."
            },
            {
              "id": 35,
              "label": "35",
              "section": "C",
              "type": "choice",
              "prompt": "What do Mike and his friends often discuss on their class forum?",
              "keys": [
                "B"
              ],
              "official": "B",
              "weight": 20,
              "options": [
                "Their favorite songs",
                "Homework and personal problems",
                "New games to play",
                "Family trips"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Mike và các bạn thường thảo luận gì trên diễn đàn? Bài tập và vấn đề cá nhân.",
              "note": "Homework và their problems xuất hiện trong cùng danh sách.",
              "quote": "They also discuss homework, their problems and how to deal with pressure from parents, friends, and schoolwork."
            },
            {
              "id": 36,
              "label": "36",
              "section": "C",
              "type": "choice",
              "prompt": "The word “<b>They</b>” line 5 refers to:",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "Mike and his teachers",
                "Mike and his parents",
                "Mike and his friends",
                "Mike and his classmates’ parents"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "They chỉ Mike và các bạn của cậu ấy.",
              "note": "Câu liền trước nêu He and his friends, nhóm thực hiện các hoạt động trên diễn đàn.",
              "quote": "He and his friends upload pictures and videos about their class activities."
            },
            {
              "id": 37,
              "label": "37",
              "section": "C",
              "type": "choice",
              "prompt": "<b>Which statement is TRUE according to the passage?</b>",
              "keys": [
                "C"
              ],
              "official": "C",
              "weight": 20,
              "options": [
                "Mike doesn’t like spending time with his family.",
                "Mike only studies and never does any sports.",
                "Mike believes being active keeps him healthy and happy.",
                "Mike has trouble managing his schoolwork."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Mike tin rằng sống năng động giúp khỏe mạnh và vui vẻ.",
              "note": "Being active tương ứng với có lối sống năng động.",
              "quote": "Mike believes that being active helps him stay healthy and happy."
            }
          ]
        }
      ],
      "lead": []
    },
    {
      "letter": "D",
      "name": "WRITING",
      "title": "D. WRITING (2.6 POINTS)",
      "tasks": [
        {
          "title": "<b>I. Put the following words and phrases in correct order to make sentences.</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 38,
              "label": "38",
              "section": "D",
              "type": "choice",
              "prompt": "<i>You / must / not / talk / loudly / in / library.</i>",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "issue": "Các cụm gợi ý chưa có mạo từ “the”; đề cung cấp bốn phương án hoàn chỉnh.",
              "options": [
                "You must not talk loudly in the library.",
                "You must not to talk loudly in the library.",
                "You must not talking loudly in the library.",
                "You must not talk loudly at library"
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Bạn không được nói to trong thư viện.",
              "note": "Must not + động từ nguyên mẫu. Dùng in the library để chỉ ở bên trong thư viện."
            },
            {
              "id": 39,
              "label": "39",
              "section": "D",
              "type": "choice",
              "prompt": "<i>Many / ethnic / groups / live / remote / areas / Viet Nam.</i>",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "issue": "Các cụm gợi ý chưa có đủ giới từ; đề cung cấp bốn phương án hoàn chỉnh.",
              "options": [
                "Many ethnic groups live in remote areas of Viet Nam.",
                "Many ethnic groups live on remote areas of Viet Nam.",
                "Many ethnic groups lives in remote areas of Viet Nam.",
                "Many ethnic groups live at remote areas of Viet Nam."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Nhiều dân tộc sống ở các vùng xa của Việt Nam.",
              "note": "Live in + khu vực; live hòa hợp với chủ ngữ groups số nhiều."
            },
            {
              "id": 40,
              "label": "40",
              "section": "D",
              "type": "choice",
              "prompt": "<i>The air / mountains / be / cleaner / than / lowlands.</i>",
              "keys": [
                "A"
              ],
              "official": "A",
              "weight": 20,
              "issue": "Các cụm gợi ý cần chia “be” và bổ sung giới từ; đề cung cấp bốn phương án hoàn chỉnh.",
              "options": [
                "The air in the mountains is cleaner than in the lowlands.",
                "The air on the mountains is more cleaner than in the lowlands.",
                "The air at the mountains is cleaner than in the lowlands.",
                "The air in the mountains is cleaner than the lowlands."
              ],
              "labels": [
                "A",
                "B",
                "C",
                "D"
              ],
              "translation": "Không khí trên núi sạch hơn ở vùng thấp.",
              "note": "Is cleaner than là so sánh hơn. In the lowlands giúp so sánh không khí tại hai địa điểm."
            }
          ]
        },
        {
          "title": "<b>II. Rewrite the sentences so that it has the same meaning as the first one.</b>",
          "passage": [],
          "example": [],
          "questions": [
            {
              "id": 41,
              "label": "41",
              "section": "D",
              "type": "rewrite",
              "prompt": "She didn’t study hard, so she failed the exam.",
              "keys": [
                "Because she didn’t study hard, she failed the exam."
              ],
              "official": "Because she didn’t study hard, she failed the exam.",
              "weight": 20,
              "starter": "→ Because",
              "gradingStarter": "Because",
              "translation": "Cô ấy trượt kỳ thi vì không học chăm.",
              "note": "Because đưa nguyên nhân lên trước. Bỏ so khi kết hợp lại hai vế."
            },
            {
              "id": 42,
              "label": "42",
              "section": "D",
              "type": "rewrite",
              "prompt": "I adore listening to music every day.",
              "keys": [
                "I am interested in listening to music every day.",
                "I am keen on listening to music every day.",
                "I am fond of listening to music every day.",
                "I am crazy about listening to music every day.",
                "I am into listening to music every day."
              ],
              "official": "I am interested in listening to music every day.",
              "weight": 20,
              "starter": "→ I am",
              "gradingStarter": "I am",
              "translation": "Tôi thích nghe nhạc mỗi ngày.",
              "note": "Be interested in, keen on hoặc fond of đều có thể diễn tả sở thích với listening."
            },
            {
              "id": 43,
              "label": "43",
              "section": "D",
              "type": "rewrite",
              "prompt": "Nam speaks English better than his brother.",
              "keys": [
                "Nam’s brother speaks English worse than Nam.",
                "Nam’s brother speaks English worse than him.",
                "Nam’s brother speaks English worse than he does.",
                "Nam’s brother doesn’t speak English as well as Nam.",
                "Nam’s brother doesn’t speak English as well as him.",
                "Nam’s brother doesn’t speak English as well as he does."
              ],
              "official": "Nam’s brother speaks English worse than Nam.",
              "weight": 20,
              "starter": "→ Nam’s brother",
              "gradingStarter": "Nam’s brother",
              "translation": "Nam nói tiếng Anh tốt hơn anh hoặc em trai.",
              "note": "Đảo chủ thể thì dùng worse than hoặc not as well as, giữ chi tiết English."
            },
            {
              "id": 44,
              "label": "44",
              "section": "D",
              "type": "rewrite",
              "prompt": "It is a good idea for you to hand things with both hands to adults in Viet Nam.",
              "keys": [
                "You should hand things with both hands to adults in Viet Nam."
              ],
              "official": "You should hand things with both hands to adults in Viet Nam.",
              "weight": 20,
              "starter": "→ You should",
              "gradingStarter": "You should",
              "translation": "Ở Việt Nam, bạn nên đưa đồ cho người lớn bằng hai tay.",
              "note": "You should + động từ nguyên mẫu thay lời khuyên It is a good idea."
            },
            {
              "id": 45,
              "label": "45",
              "section": "D",
              "type": "rewrite",
              "prompt": "If she doesn’t know the way to chase away bad spirits, she will put up a bamboo pole.",
              "keys": [
                "Unless she knows the way to chase away bad spirits, she will put up a bamboo pole."
              ],
              "official": "Unless she knows the way to chase away bad spirits, she will put up a bamboo pole.",
              "weight": 20,
              "starter": "→ Unless",
              "gradingStarter": "Unless",
              "translation": "Nếu cô ấy không biết cách xua tà ma, cô ấy sẽ dựng cây tre.",
              "note": "Unless tương đương if … not, đưa động từ về dạng khẳng định knows."
            }
          ]
        }
      ],
      "lead": []
    }
  ]
};
