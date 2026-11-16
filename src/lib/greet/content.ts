import "server-only";
import { validateGreetingRotations } from "./policy.ts";

/**
 * Frozen daily rotation verified against the Notion gallery on 2026-11-03.
 * The catalog contained 87 image-bearing records and one empty draft. This initial
 * pool contains reviewed, encouraging excerpts; incomplete or malformed quotes are excluded.
 * Excerpts preserve the source text, including its nonbreaking spaces and line breaks.
 * Keep published rotations unchanged; append a new version with a future effective date.
 */
export const greetingRotations = validateGreetingRotations([
  {
    "version": "v1",
    "effectiveFrom": "2026-11-03",
    "entries": [
      {
        "id": "genesis-1-3",
        "artworkPageId": "205035a2-d17b-812a-8b6d-cf4f11d36cbb",
        "artworkTitle": {
          "en": "Genesis 1:1-31",
          "zh-TW": "創世記 1:1-31"
        },
        "verse": {
          "en": "And God said, Let there be light: and there was light.",
          "zh-TW": "神說：要有光，就有了光。"
        },
        "reference": {
          "en": "Genesis 1:3",
          "zh-TW": "創世記 1:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 1,
          "verse": 3,
          "section": "1:1-31",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "exodus-3-12",
        "artworkPageId": "211035a2-d17b-80aa-bbb6-efecdf8bed68",
        "artworkTitle": {
          "en": "Exodus 3:1-22",
          "zh-TW": "出埃及記 3:1-22"
        },
        "verse": {
          "en": "Certainly I will be with thee;",
          "zh-TW": "我必與你同在。"
        },
        "reference": {
          "en": "Exodus 3:12",
          "zh-TW": "出埃及記 3:12"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 3,
          "verse": 12,
          "section": "3:1-22",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-9-13",
        "artworkPageId": "2ac035a2-d17b-8003-8394-f043c3a4df49",
        "artworkTitle": {
          "en": "Genesis 9:1-19",
          "zh-TW": "創世記 9:1-19"
        },
        "verse": {
          "en": "I have set my rainbow in the clouds, and it will be the sign of the covenant between me and the earth.",
          "zh-TW": "我把虹放在雲彩中，這就可作我與地立約的記號了。"
        },
        "reference": {
          "en": "Genesis 9:13",
          "zh-TW": "創世記 9:13"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 9,
          "verse": 13,
          "section": "9:1-19",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "exodus-14-14",
        "artworkPageId": "212035a2-d17b-808a-9ea5-dab4a1d1fcbf",
        "artworkTitle": {
          "en": "Exodus 14:1-31",
          "zh-TW": "出埃及記 14:1-31"
        },
        "verse": {
          "en": "The Lord shall fight for you, and ye shall hold your peace.",
          "zh-TW": "耶和華必為你們爭戰；你們只管靜默，不要作聲。"
        },
        "reference": {
          "en": "Exodus 14:14",
          "zh-TW": "出埃及記 14:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 14,
          "verse": 14,
          "section": "14:1-31",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "exodus-15-2",
        "artworkPageId": "212035a2-d17b-8099-a217-cd885de44310",
        "artworkTitle": {
          "en": "Exodus 15:1-27",
          "zh-TW": "出埃及記 15:1-27"
        },
        "verse": {
          "en": "The Lord is my strength and song, and he is become my salvation: he is my God, and I will prepare him an habitation; my father's God, and I will exalt him.",
          "zh-TW": "耶和華是我的力量，我的詩歌，也成了我的拯救。這是我的神，我要讚美他，是我父親的神，我要尊崇他。"
        },
        "reference": {
          "en": "Exodus 15:2",
          "zh-TW": "出埃及記 15:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 15,
          "verse": 2,
          "section": "15:1-27",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-15-1",
        "artworkPageId": "2ac035a2-d17b-804f-ac13-e01be9a27364",
        "artworkTitle": {
          "en": "Genesis 15:1-5",
          "zh-TW": "創世記 15:1-5"
        },
        "verse": {
          "en": "Do not be afraid, Abram.\nI am your shield,\nyour very great reward.",
          "zh-TW": "亞伯蘭，你不要懼怕！我是你的盾牌，必大大的賞賜你。"
        },
        "reference": {
          "en": "Genesis 15:1",
          "zh-TW": "創世記 15:1"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 15,
          "verse": 1,
          "section": "15:1-5",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-18-14",
        "artworkPageId": "2e0035a2-d17b-8012-8af3-ef94bf25d97a",
        "artworkTitle": {
          "en": "Genesis 18:1-33",
          "zh-TW": "創世記 18:1-33"
        },
        "verse": {
          "en": "Is anything too hard for the Lord?",
          "zh-TW": "耶和華豈有難成的事嗎？"
        },
        "reference": {
          "en": "Genesis 18:14",
          "zh-TW": "創世記 18:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 18,
          "verse": 14,
          "section": "18:1-33",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-21-6",
        "artworkPageId": "2ac035a2-d17b-8018-b506-c07ae9735513",
        "artworkTitle": {
          "en": "Genesis 21:1-7",
          "zh-TW": "創世記 21:1-7"
        },
        "verse": {
          "en": "God has brought me laughter, and everyone who hears about this will laugh with me.",
          "zh-TW": "神使我喜笑，凡聽見的必與我一同喜笑；"
        },
        "reference": {
          "en": "Genesis 21:6",
          "zh-TW": "創世記 21:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 21,
          "verse": 6,
          "section": "21:1-7",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-26-24",
        "artworkPageId": "2df035a2-d17b-80aa-ae5e-fcee9e277639",
        "artworkTitle": {
          "en": "Genesis 26:18-31",
          "zh-TW": "創世記 26:18-31"
        },
        "verse": {
          "en": "Do not be afraid, for I am with you;",
          "zh-TW": "你不要怕，因為我與你同在；"
        },
        "reference": {
          "en": "Genesis 26:24",
          "zh-TW": "創世記 26:24"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 26,
          "verse": 24,
          "section": "26:18-31",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-8-22",
        "artworkPageId": "2e0035a2-d17b-808b-8f2d-f39d6dc73268",
        "artworkTitle": {
          "en": "Genesis 8:1-22",
          "zh-TW": "創世記 8:1-22"
        },
        "verse": {
          "en": "As long as the earth endures,\nseedtime and harvest,\ncold and heat,\nsummer and winter,\nday and night\nwill never cease.",
          "zh-TW": "大地尚存之日，\n播種、收割，\n寒暑、\n冬夏、\n白晝和黑夜\n必然循環不息。"
        },
        "reference": {
          "en": "Genesis 8:22",
          "zh-TW": "創世記 8:22"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 8,
          "verse": 22,
          "section": "8:1-22",
          "verifiedOn": "2026-11-03"
        }
      },
      {
        "id": "genesis-12-2",
        "artworkPageId": "2ac035a2-d17b-80ab-a84c-c1f3327fa84c",
        "artworkTitle": {
          "en": "Genesis 12:1-8",
          "zh-TW": "創世記 12:1-8"
        },
        "verse": {
          "en": "I will make you into a great nation,\nand I will bless you;\nI will make your name great,\nand you will be a blessing.",
          "zh-TW": "我必叫你成為大國。我必賜福給你，叫你的名為大；你也要叫別人得福。"
        },
        "reference": {
          "en": "Genesis 12:2",
          "zh-TW": "創世記 12:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 12,
          "verse": 2,
          "section": "12:1-8",
          "verifiedOn": "2026-11-03"
        }
      }
    ]
  },
  {
    "version": "v2",
    "effectiveFrom": "2026-11-17",
    "entries": [
      {
        "id": "exodus-11-7",
        "artworkPageId": "212035a2-d17b-80ff-abc0-fed6c721163c",
        "artworkTitle": {
          "en": "Exodus 11:1-10",
          "zh-TW": "出埃及記 11:1-10"
        },
        "verse": {
          "en": "But against any of the children of Israel shall not a dog move his tongue, against man or beast: that ye may know how that the Lord doth put a difference between the Egyptians and Israel.",
          "zh-TW": "至於以色列中，無論是人是牲畜，連狗也不敢向他們搖舌，好叫你們知道耶和華是將埃及人和以色列人分別出來。"
        },
        "reference": {
          "en": "Exodus 11:7",
          "zh-TW": "出埃及記 11:7"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 11,
          "verse": 7,
          "section": "11:1-10",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-48-20",
        "artworkPageId": "2e0035a2-d17b-8045-a543-d4bbdabeb356",
        "artworkTitle": {
          "en": "Genesis 48:1-22",
          "zh-TW": "創世記 48:1-22"
        },
        "verse": {
          "en": "May God make you like Ephraim and Manasseh.",
          "zh-TW": "願　神使你像以法蓮和瑪拿西一樣。"
        },
        "reference": {
          "en": "Genesis 48:20",
          "zh-TW": "創世記 48:20"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 48,
          "verse": 20,
          "section": "48:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-7-6",
        "artworkPageId": "212035a2-d17b-8024-921f-d071f1e5591f",
        "artworkTitle": {
          "en": "Exodus 7:1-25",
          "zh-TW": "出埃及記 7:1-25"
        },
        "verse": {
          "en": "And Moses and Aaron did as the Lord commanded them, so did they.",
          "zh-TW": "摩西、亞倫這樣行；耶和華怎樣吩咐他們，他們就照樣行了。"
        },
        "reference": {
          "en": "Exodus 7:6",
          "zh-TW": "出埃及記 7:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 7,
          "verse": 6,
          "section": "7:1-25",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-45-5",
        "artworkPageId": "2e0035a2-d17b-8098-a100-c37e2f781254",
        "artworkTitle": {
          "en": "Genesis 45:1-28",
          "zh-TW": "創世記 45:1-28"
        },
        "verse": {
          "en": "And now, do not be distressed and do not be angry with yourselves for selling me here, because it was to save lives that God sent me ahead of you.",
          "zh-TW": "現在你們不要因為把我賣到這裡來，而自憂自責。這原是　神差派我在你們以先來這裡，為要保全性命。"
        },
        "reference": {
          "en": "Genesis 45:5",
          "zh-TW": "創世記 45:5"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 45,
          "verse": 5,
          "section": "45:1-28",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-28-4",
        "artworkPageId": "2df035a2-d17b-801c-8a28-fd5a39ca3740",
        "artworkTitle": {
          "en": "Genesis 28:1-22",
          "zh-TW": "創世記 28:1-22"
        },
        "verse": {
          "en": "May he give you and your descendants the blessing given to Abraham, so that you may take possession of the land where you now reside as a foreigner, the land God gave to Abraham.",
          "zh-TW": "願　神把應許給亞伯拉罕的福，賜給你和你的後裔，使你可以得著你寄居的地為業，就是　神賜給亞伯拉罕的。"
        },
        "reference": {
          "en": "Genesis 28:4",
          "zh-TW": "創世記 28:4"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 28,
          "verse": 4,
          "section": "28:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-9-29",
        "artworkPageId": "212035a2-d17b-8008-ad82-d68f1f2d7658",
        "artworkTitle": {
          "en": "Exodus 9:1-35",
          "zh-TW": "出埃及記 9:1-35"
        },
        "verse": {
          "en": "As soon as I am gone out of the city, I will spread abroad my hands unto the Lord; and the thunder shall cease, neither shall there be any more hail; that thou mayest know how that the earth is the Lord's.",
          "zh-TW": "我一出城，就要向耶和華舉手禱告；雷必止住，也不再有冰雹，叫你知道全地都是屬耶和華的。"
        },
        "reference": {
          "en": "Exodus 9:29",
          "zh-TW": "出埃及記 9:29"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 9,
          "verse": 29,
          "section": "9:1-35",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-44-17",
        "artworkPageId": "2e0035a2-d17b-80ff-93ac-dc060118e969",
        "artworkTitle": {
          "en": "Genesis 44:1-34",
          "zh-TW": "創世記 44:1-34"
        },
        "verse": {
          "en": "Only the man who was found to have the cup will become my slave. The rest of you, go back to your father in peace.",
          "zh-TW": "在誰的手裡搜出杯來，誰就要作我的奴僕；你們其餘的人，可以平平安安地上你們父親那裡去。"
        },
        "reference": {
          "en": "Genesis 44:17",
          "zh-TW": "創世記 44:17"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 44,
          "verse": 17,
          "section": "44:1-34",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-35-3",
        "artworkPageId": "2e0035a2-d17b-802e-b7c6-ce42e47fa013",
        "artworkTitle": {
          "en": "Genesis 35:1-29",
          "zh-TW": "創世記 35:1-29"
        },
        "verse": {
          "en": "Then come, let us go up to Bethel, where I will build an altar to God, who answered me in the day of my distress and who has been with me wherever I have gone.",
          "zh-TW": "我們要起程，上伯特利去；我要在那裡給　神築一座祭壇，他就是在我遭患難的時候應允我的呼求，在我所行的路上與我同行的那一位。"
        },
        "reference": {
          "en": "Genesis 35:3",
          "zh-TW": "創世記 35:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 35,
          "verse": 3,
          "section": "35:1-29",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-10-5",
        "artworkPageId": "2ac035a2-d17b-8011-97e4-d7e63443aa11",
        "artworkTitle": {
          "en": "Genesis 10:1-22",
          "zh-TW": "創世記 10:1-22"
        },
        "verse": {
          "en": "From these the maritime peoples spread out into their territories by their clans within their nations, each with its own language.",
          "zh-TW": "這些人的後裔將各國的地土、海島分開居住，各隨各的方言、宗族立國。"
        },
        "reference": {
          "en": "Genesis 10:5",
          "zh-TW": "創世記 10:5"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 10,
          "verse": 5,
          "section": "10:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-13-22",
        "artworkPageId": "212035a2-d17b-8060-9a2c-fe753c124420",
        "artworkTitle": {
          "en": "Exodus 13:1-22",
          "zh-TW": "出埃及記 13:1-22"
        },
        "verse": {
          "en": "He took not away the pillar of the cloud by day, nor the pillar of fire by night, from before the people.",
          "zh-TW": "日間雲柱，夜間火柱，總不離開百姓的面前。"
        },
        "reference": {
          "en": "Exodus 13:22",
          "zh-TW": "出埃及記 13:22"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 13,
          "verse": 22,
          "section": "13:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-31-3",
        "artworkPageId": "2df035a2-d17b-8050-9fdc-c56b10adc904",
        "artworkTitle": {
          "en": "Genesis 31:1-55",
          "zh-TW": "創世記 31:1-55"
        },
        "verse": {
          "en": "Go back to the land of your fathers and to your relatives, and I will be with you.",
          "zh-TW": "你要回到你列祖之地，到你的親族那裡去，我必與你同在。"
        },
        "reference": {
          "en": "Genesis 31:3",
          "zh-TW": "創世記 31:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 31,
          "verse": 3,
          "section": "31:1-55",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-6-7",
        "artworkPageId": "212035a2-d17b-80a8-8053-fc859df3e6da",
        "artworkTitle": {
          "en": "Exodus 6:1-30",
          "zh-TW": "出埃及記 6:1-30"
        },
        "verse": {
          "en": "And I will take you to me for a people, and I will be to you a God: and ye shall know that I am the Lord your God, which bringeth you out from under the burdens of the Egyptians.",
          "zh-TW": "我要以你們為我的百姓，我也要作你們的神。你們要知道我是耶和華─你們的神，是救你們脫離埃及人之重擔的。"
        },
        "reference": {
          "en": "Exodus 6:7",
          "zh-TW": "出埃及記 6:7"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 6,
          "verse": 7,
          "section": "6:1-30",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-3-2",
        "artworkPageId": "211035a2-d17b-80aa-8ade-e615e9e00e88",
        "artworkTitle": {
          "en": "Genesis 3:1-6",
          "zh-TW": "創世記 3:1-6"
        },
        "verse": {
          "en": "We may eat of the fruit of the trees of the garden",
          "zh-TW": "園中樹上的果子，我們可以吃"
        },
        "reference": {
          "en": "Genesis 3:2",
          "zh-TW": "創世記 3:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 3,
          "verse": 2,
          "section": "3:1-6",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-19-4",
        "artworkPageId": "212035a2-d17b-808b-867a-c09ab50eed3f",
        "artworkTitle": {
          "en": "Exodus 19:1-25",
          "zh-TW": "出埃及記 19:1-25"
        },
        "verse": {
          "en": "Ye have seen what I did unto the Egyptians, and how I bare you on eagles' wings, and brought you unto myself.",
          "zh-TW": "我向埃及人所行的事，你們都看見了，且看見我如鷹將你們背在翅膀上，帶來歸我。"
        },
        "reference": {
          "en": "Exodus 19:4",
          "zh-TW": "出埃及記 19:4"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 19,
          "verse": 4,
          "section": "19:1-25",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-9-26",
        "artworkPageId": "2ac035a2-d17b-8062-9e87-e83a4f344c62",
        "artworkTitle": {
          "en": "Genesis 9:20-29",
          "zh-TW": "創世記 9:20-29"
        },
        "verse": {
          "en": "Praise be to the Lord, the God of Shem!",
          "zh-TW": "耶和華─閃的神是應當稱頌的！"
        },
        "reference": {
          "en": "Genesis 9:26",
          "zh-TW": "創世記 9:26"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 9,
          "verse": 26,
          "section": "9:20-29",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-19-29",
        "artworkPageId": "2df035a2-d17b-8055-959b-cec9ef19f79e",
        "artworkTitle": {
          "en": "Genesis 19:27-38",
          "zh-TW": "創世記 19:27-38"
        },
        "verse": {
          "en": "So when God destroyed the cities of the plain, he remembered Abraham, and he brought Lot out of the catastrophe that overthrew the cities where Lot had lived.",
          "zh-TW": "神毀滅那平原上的眾城，傾覆羅得所住過的眾城的時候，　神記念亞伯拉罕，把羅得從傾覆中救出來。"
        },
        "reference": {
          "en": "Genesis 19:29",
          "zh-TW": "創世記 19:29"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 19,
          "verse": 29,
          "section": "19:27-38",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-49-13",
        "artworkPageId": "2e0035a2-d17b-806e-90c3-eae8baada206",
        "artworkTitle": {
          "en": "Genesis 49:1-33",
          "zh-TW": "創世記 49:1-33"
        },
        "verse": {
          "en": "Zebulun will live by the seashore\nand become a haven for ships;\nhis border will extend toward Sidon.",
          "zh-TW": "西布倫必在沿海地帶居住，他必成為船隻停泊的港口，他的邊界必伸到西頓。"
        },
        "reference": {
          "en": "Genesis 49:13",
          "zh-TW": "創世記 49:13"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 49,
          "verse": 13,
          "section": "49:1-33",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-11-1",
        "artworkPageId": "2ac035a2-d17b-806d-bf5e-dac9a7a5e264",
        "artworkTitle": {
          "en": "Genesis 11:1-9",
          "zh-TW": "創世記 11:1-9"
        },
        "verse": {
          "en": "Now the whole world had one language and a common speech.",
          "zh-TW": "那時，天下人的口音、言語都是一樣。"
        },
        "reference": {
          "en": "Genesis 11:1",
          "zh-TW": "創世記 11:1"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 11,
          "verse": 1,
          "section": "11:1-9",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-12-14",
        "artworkPageId": "212035a2-d17b-80a6-a24d-ce94366d787f",
        "artworkTitle": {
          "en": "Exodus 12:1-51",
          "zh-TW": "出埃及記 12:1-51"
        },
        "verse": {
          "en": "And this day shall be unto you for a memorial; and ye shall keep it a feast to the Lord throughout your generations; ye shall keep it a feast by an ordinance for ever.",
          "zh-TW": "你們要記念這日，守為耶和華的節，作為你們世世代代永遠的定例。"
        },
        "reference": {
          "en": "Exodus 12:14",
          "zh-TW": "出埃及記 12:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 12,
          "verse": 14,
          "section": "12:1-51",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-6-8",
        "artworkPageId": "2ac035a2-d17b-804f-8e04-c0506e566521",
        "artworkTitle": {
          "en": "Genesis 6:1-22",
          "zh-TW": "創世記 6:1-22"
        },
        "verse": {
          "en": "But Noah found favor in the eyes of the Lord.",
          "zh-TW": "惟有挪亞在耶和華眼前蒙恩。"
        },
        "reference": {
          "en": "Genesis 6:8",
          "zh-TW": "創世記 6:8"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 6,
          "verse": 8,
          "section": "6:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-46-3",
        "artworkPageId": "2e0035a2-d17b-8090-86bd-f615b0349f47",
        "artworkTitle": {
          "en": "Genesis 46:1-34, 47:1-12",
          "zh-TW": "創世記 46:1-34, 47:1-12"
        },
        "verse": {
          "en": "Do not be afraid to go down to Egypt, for I will make you into a great nation there.",
          "zh-TW": "你不要怕下埃及去，因為我必使你在那裡成為大國。"
        },
        "reference": {
          "en": "Genesis 46:3",
          "zh-TW": "創世記 46:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 46,
          "verse": 3,
          "section": "46:1-34, 47:1-12",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-23-6",
        "artworkPageId": "2e0035a2-d17b-809a-8c9e-d6d08d116cba",
        "artworkTitle": {
          "en": "Genesis 23:1-20",
          "zh-TW": "創世記 23:1-20"
        },
        "verse": {
          "en": "You are a mighty prince among us. Bury your dead in the choicest of our tombs. None of us will refuse you his tomb for burying your dead.",
          "zh-TW": "你在我們中間是一位尊貴的王子，你可以在我們最好的墳地裡埋葬你死了的人，我們必沒有人阻止你在他的墳地埋葬你死了的人。"
        },
        "reference": {
          "en": "Genesis 23:6",
          "zh-TW": "創世記 23:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 23,
          "verse": 6,
          "section": "23:1-20",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-26-3",
        "artworkPageId": "2df035a2-d17b-8062-a34a-fe742ff6b479",
        "artworkTitle": {
          "en": "Genesis 26:1-11",
          "zh-TW": "創世記 26:1-11"
        },
        "verse": {
          "en": "Stay in this land for a while, and I will be with you and will bless you. For to you and your descendants I will give all these lands and will confirm the oath I swore to your father Abraham.",
          "zh-TW": "你要寄居在這地，我必與你同在，必賜福給你，因為我要把這全地都賜給你和你的後裔，履行我向你父親亞伯拉罕所起的誓。"
        },
        "reference": {
          "en": "Genesis 26:3",
          "zh-TW": "創世記 26:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 26,
          "verse": 3,
          "section": "26:1-11",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-3-21",
        "artworkPageId": "2ac035a2-d17b-801d-a93f-cdd86e3b8e4e",
        "artworkTitle": {
          "en": "Genesis 3:21-24",
          "zh-TW": "創世記 3:21-24"
        },
        "verse": {
          "en": "The Lord God made garments of skin for Adam and his wife and clothed them.",
          "zh-TW": "耶和華神為亞當和他妻子用皮子作衣服給他們穿。"
        },
        "reference": {
          "en": "Genesis 3:21",
          "zh-TW": "創世記 3:21"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 3,
          "verse": 21,
          "section": "3:21-24",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-16-15",
        "artworkPageId": "212035a2-d17b-801d-b27f-d4a076b83405",
        "artworkTitle": {
          "en": "Exodus 16:1-36",
          "zh-TW": "出埃及記 16:1-36"
        },
        "verse": {
          "en": "This is the bread which the Lord hath given you to eat.",
          "zh-TW": "這就是耶和華給你們吃的食物。"
        },
        "reference": {
          "en": "Exodus 16:15",
          "zh-TW": "出埃及記 16:15"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 16,
          "verse": 15,
          "section": "16:1-36",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-30-30",
        "artworkPageId": "2df035a2-d17b-8071-b0a0-c15d74cf6f63",
        "artworkTitle": {
          "en": "Genesis 30:25-43",
          "zh-TW": "創世記 30:25-43"
        },
        "verse": {
          "en": "The little you had before I came has increased greatly, and the Lord has blessed you wherever I have been.",
          "zh-TW": "我沒來以前，你所有的很少，現在卻大大地增加了；耶和華隨著我的腳蹤賜福給你。"
        },
        "reference": {
          "en": "Genesis 30:30",
          "zh-TW": "創世記 30:30"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 30,
          "verse": 30,
          "section": "30:25-43",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-13-15",
        "artworkPageId": "2ac035a2-d17b-80ad-b551-d087e7e73879",
        "artworkTitle": {
          "en": "Genesis 13:1-18",
          "zh-TW": "創世記 13:1-18"
        },
        "verse": {
          "en": "All the land that you see I will give to you and your offspring forever.",
          "zh-TW": "凡你所看見的一切地，我都要賜給你和你的後裔，直到永遠。"
        },
        "reference": {
          "en": "Genesis 13:15",
          "zh-TW": "創世記 13:15"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 13,
          "verse": 15,
          "section": "13:1-18",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-27-28",
        "artworkPageId": "2df035a2-d17b-80fe-a2cc-c328638b963a",
        "artworkTitle": {
          "en": "Genesis 27:1-46",
          "zh-TW": "創世記 27:1-46"
        },
        "verse": {
          "en": "May God give you heaven’s dew\nand earth’s richness—\nan abundance of grain and new wine.",
          "zh-TW": "願　神賜給你\n天上的甘露，\n地上的沃土，\n以及大量五穀和美酒。"
        },
        "reference": {
          "en": "Genesis 27:28",
          "zh-TW": "創世記 27:28"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 27,
          "verse": 28,
          "section": "27:1-46",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-10-2",
        "artworkPageId": "212035a2-d17b-80e7-9964-ff2eda5d7455",
        "artworkTitle": {
          "en": "Exodus 10:1-29",
          "zh-TW": "出埃及記 10:1-29"
        },
        "verse": {
          "en": "And that thou mayest tell in the ears of thy son, and of thy son's son, what things I have wrought in Egypt, and my signs which I have done among them; that ye may know how that I am the Lord.",
          "zh-TW": "並要叫你將我向埃及人所做的事，和在他們中間所行的神蹟，傳於你兒子和你孫子的耳中，好叫你們知道我是耶和華。"
        },
        "reference": {
          "en": "Exodus 10:2",
          "zh-TW": "出埃及記 10:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 10,
          "verse": 2,
          "section": "10:1-29",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-1-20",
        "artworkPageId": "205035a2-d17b-81e5-95e9-eb1873e6a0dd",
        "artworkTitle": {
          "en": "Exodus 1:1-22",
          "zh-TW": "出埃及記 1:1-22"
        },
        "verse": {
          "en": "Therefore God dealt well with the midwives: and the people multiplied, and waxed very mighty.",
          "zh-TW": "神厚待收生婆。以色列人多起來，極其強盛。"
        },
        "reference": {
          "en": "Exodus 1:20",
          "zh-TW": "出埃及記 1:20"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 1,
          "verse": 20,
          "section": "1:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-41-52",
        "artworkPageId": "2e0035a2-d17b-804d-92e3-cada7b902c68",
        "artworkTitle": {
          "en": "Genesis 41:1-57",
          "zh-TW": "創世記 41:1-57"
        },
        "verse": {
          "en": "It is because God has made me fruitful in the land of my suffering.",
          "zh-TW": "神使我在受苦之地繁盛起來。"
        },
        "reference": {
          "en": "Genesis 41:52",
          "zh-TW": "創世記 41:52"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 41,
          "verse": 52,
          "section": "41:1-57",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-50-20",
        "artworkPageId": "2e0035a2-d17b-8023-a7a3-c8f08c1cdd3b",
        "artworkTitle": {
          "en": "Genesis 50:1-26",
          "zh-TW": "創世記 50:1-26"
        },
        "verse": {
          "en": "You intended to harm me, but God intended it for good to accomplish what is now being done, the saving of many lives.",
          "zh-TW": "從前你們有意要害我，但　神有美好的意思在其中，為要成就今日的光景，使許多人的性命得以保全。"
        },
        "reference": {
          "en": "Genesis 50:20",
          "zh-TW": "創世記 50:20"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 50,
          "verse": 20,
          "section": "50:1-26",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-37-14",
        "artworkPageId": "2e0035a2-d17b-804b-ab8b-dca30ef2d36e",
        "artworkTitle": {
          "en": "Genesis 37:1-36",
          "zh-TW": "創世記 37:1-36"
        },
        "verse": {
          "en": "Go and see if all is well with your brothers and with the flocks, and bring word back to me.",
          "zh-TW": "你去看看你的哥哥們是不是平安，羊群是不是平安，就回來告訴我。"
        },
        "reference": {
          "en": "Genesis 37:14",
          "zh-TW": "創世記 37:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 37,
          "verse": 14,
          "section": "37:1-36",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-7-1",
        "artworkPageId": "2ac035a2-d17b-80ea-b7a3-d301494175f9",
        "artworkTitle": {
          "en": "Genesis 7:1-16",
          "zh-TW": "創世記 7:1-16"
        },
        "verse": {
          "en": "Go into the ark, you and your whole family, because I have found you righteous in this generation.",
          "zh-TW": "你和你的全家都要進入方舟；因為在這世代中，我見你在我面前是義人。"
        },
        "reference": {
          "en": "Genesis 7:1",
          "zh-TW": "創世記 7:1"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 7,
          "verse": 1,
          "section": "7:1-16",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-20-6",
        "artworkPageId": "212035a2-d17b-806b-bfbb-de97ea582078",
        "artworkTitle": {
          "en": "Exodus 20:1-26",
          "zh-TW": "出埃及記 20:1-26"
        },
        "verse": {
          "en": "And shewing mercy unto thousands of them that love me, and keep my commandments.",
          "zh-TW": "愛我、守我誡命的，我必向他們發慈愛，直到千代。"
        },
        "reference": {
          "en": "Exodus 20:6",
          "zh-TW": "出埃及記 20:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 20,
          "verse": 6,
          "section": "20:1-26",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-14-19",
        "artworkPageId": "2ac035a2-d17b-80ba-9836-c1a619db9996",
        "artworkTitle": {
          "en": "Genesis 14:1-24",
          "zh-TW": "創世記 14:1-24"
        },
        "verse": {
          "en": "Blessed be Abram by God Most High,\nCreator of heaven and earth.",
          "zh-TW": "願天地的主、至高的神賜福與亞伯蘭！"
        },
        "reference": {
          "en": "Genesis 14:19",
          "zh-TW": "創世記 14:19"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 14,
          "verse": 19,
          "section": "14:1-24",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-40-8",
        "artworkPageId": "2e0035a2-d17b-8034-b840-e6b17d756940",
        "artworkTitle": {
          "en": "Genesis 40:1-23",
          "zh-TW": "創世記 40:1-23"
        },
        "verse": {
          "en": "Do not interpretations belong to God? Tell me your dreams.",
          "zh-TW": "解夢不是出於　神嗎？請把夢告訴我吧。"
        },
        "reference": {
          "en": "Genesis 40:8",
          "zh-TW": "創世記 40:8"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 40,
          "verse": 8,
          "section": "40:1-23",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-19-3",
        "artworkPageId": "2ac035a2-d17b-8068-83c9-ff9b2924d05e",
        "artworkTitle": {
          "en": "Genesis 19:1-14",
          "zh-TW": "創世記 19:1-14"
        },
        "verse": {
          "en": "He prepared a meal for them, baking bread without yeast, and they ate.",
          "zh-TW": "羅得為他們預備了筵席，烤了無酵餅，他們就吃了。"
        },
        "reference": {
          "en": "Genesis 19:3",
          "zh-TW": "創世記 19:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 19,
          "verse": 3,
          "section": "19:1-14",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-22-14",
        "artworkPageId": "2df035a2-d17b-8048-9ddf-e0035dcd956d",
        "artworkTitle": {
          "en": "Genesis 22:1-22",
          "zh-TW": "創世記 22:1-22"
        },
        "verse": {
          "en": "So Abraham called that place The Lord Will Provide. And to this day it is said, “On the mountain of the Lord it will be provided.”",
          "zh-TW": "亞伯拉罕給那地方起名叫“耶和華以勒”。直到今日，人還說：“在耶和華的山上必有預備。”"
        },
        "reference": {
          "en": "Genesis 22:14",
          "zh-TW": "創世記 22:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 22,
          "verse": 14,
          "section": "22:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-18-23",
        "artworkPageId": "212035a2-d17b-80d7-bc86-c7e1e1b49e13",
        "artworkTitle": {
          "en": "Exodus 18:1-27",
          "zh-TW": "出埃及記 18:1-27"
        },
        "verse": {
          "en": "If thou shalt do this thing, and God command thee so, then thou shalt be able to endure, and all this people shall also go to their place in peace.",
          "zh-TW": "你若這樣行，神也這樣吩咐你，你就能受得住，這百姓也都平平安安歸回他們的住處。"
        },
        "reference": {
          "en": "Exodus 18:23",
          "zh-TW": "出埃及記 18:23"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 18,
          "verse": 23,
          "section": "18:1-27",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-21-19",
        "artworkPageId": "2ac035a2-d17b-8035-bac0-e2daa7606278",
        "artworkTitle": {
          "en": "Genesis 21:14-21",
          "zh-TW": "創世記 21:14-21"
        },
        "verse": {
          "en": "Then God opened her eyes and she saw a well of water. So she went and filled the skin with water and gave the boy a drink.",
          "zh-TW": "神使夏甲的眼睛明亮，他就看見一口水井，便去將皮袋盛滿了水，給童子喝。"
        },
        "reference": {
          "en": "Genesis 21:19",
          "zh-TW": "創世記 21:19"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 21,
          "verse": 19,
          "section": "21:14-21",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-8-10",
        "artworkPageId": "212035a2-d17b-80f6-bb71-e1127a90cae4",
        "artworkTitle": {
          "en": "Exodus 8:1-32",
          "zh-TW": "出埃及記 8:1-32"
        },
        "verse": {
          "en": "Be it according to thy word: that thou mayest know that there is none like unto the Lord our God.",
          "zh-TW": "可以照你的話罷，好叫你知道沒有像耶和華─我們神的。"
        },
        "reference": {
          "en": "Exodus 8:10",
          "zh-TW": "出埃及記 8:10"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 8,
          "verse": 10,
          "section": "8:1-32",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-19-21",
        "artworkPageId": "2ac035a2-d17b-8081-b46f-e289c75fbbb0",
        "artworkTitle": {
          "en": "Genesis 19:15-26",
          "zh-TW": "創世記 19:15-26"
        },
        "verse": {
          "en": "Very well, I will grant this request too; I will not overthrow the town you speak of.",
          "zh-TW": "這事我也答應你，你所說的這城，我必不傾覆。"
        },
        "reference": {
          "en": "Genesis 19:21",
          "zh-TW": "創世記 19:21"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 19,
          "verse": 21,
          "section": "19:15-26",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-17-6",
        "artworkPageId": "212035a2-d17b-80a5-8c26-c0ac805c06c8",
        "artworkTitle": {
          "en": "Exodus 17:1-16",
          "zh-TW": "出埃及記 17:1-16"
        },
        "verse": {
          "en": "Behold, I will stand before thee there upon the rock in Horeb; and thou shalt smite the rock, and there shall come water out of it, that the people may drink.",
          "zh-TW": "我必在何烈的磐石那裡，站在你面前。你要擊打磐石，從磐石裡必有水流出來，使百姓可以喝。"
        },
        "reference": {
          "en": "Exodus 17:6",
          "zh-TW": "出埃及記 17:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 17,
          "verse": 6,
          "section": "17:1-16",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-34-21",
        "artworkPageId": "2df035a2-d17b-8095-a385-e3f142a161d9",
        "artworkTitle": {
          "en": "Genesis 34:1-31",
          "zh-TW": "創世記 34:1-31"
        },
        "verse": {
          "en": "Let them live in our land and trade in it; the land has plenty of room for them.",
          "zh-TW": "不如讓他們在這地居住，來往作買賣吧。這地兩邊都很寬闊，可以容納他們；"
        },
        "reference": {
          "en": "Genesis 34:21",
          "zh-TW": "創世記 34:21"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 34,
          "verse": 21,
          "section": "34:1-31",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-30-22",
        "artworkPageId": "2df035a2-d17b-80df-bd48-effaac21af9c",
        "artworkTitle": {
          "en": "Genesis 30:1-24",
          "zh-TW": "創世記 30:1-24"
        },
        "verse": {
          "en": "Then God remembered Rachel; he listened to her and enabled her to conceive.",
          "zh-TW": "神顧念拉結，垂聽了她的禱告，使她能生育。"
        },
        "reference": {
          "en": "Genesis 30:22",
          "zh-TW": "創世記 30:22"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 30,
          "verse": 22,
          "section": "30:1-24",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-4-12",
        "artworkPageId": "211035a2-d17b-80dd-9a1d-df2a0429a900",
        "artworkTitle": {
          "en": "Exodus 4:1-31",
          "zh-TW": "出埃及記 4:1-31"
        },
        "verse": {
          "en": "Now therefore go, and I will be with thy mouth, and teach thee what thou shalt say.",
          "zh-TW": "現在去罷，我必賜你口才，指教你所當說的話。"
        },
        "reference": {
          "en": "Exodus 4:12",
          "zh-TW": "出埃及記 4:12"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 4,
          "verse": 12,
          "section": "4:1-31",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-2-3",
        "artworkPageId": "213035a2-d17b-80d3-acdc-d53e5a20e69a",
        "artworkTitle": {
          "en": "Genesis 2:1-25",
          "zh-TW": "創世記 2:1-25"
        },
        "verse": {
          "en": "And God blessed the seventh day, and sanctified it: because that in it he had rested from all his work which God created and made.",
          "zh-TW": "神賜福給第七日，定為聖日；因為在這日，神歇了他一切創造的工，就安息了。"
        },
        "reference": {
          "en": "Genesis 2:3",
          "zh-TW": "創世記 2:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 2,
          "verse": 3,
          "section": "2:1-25",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-7-18",
        "artworkPageId": "2ac035a2-d17b-804b-b944-f51846f94db0",
        "artworkTitle": {
          "en": "Genesis 7:17-24",
          "zh-TW": "創世記 7:17-24"
        },
        "verse": {
          "en": "The waters rose and increased greatly on the earth, and the ark floated on the surface of the water.",
          "zh-TW": "水勢浩大，在地上大大地往上長，方舟在水面上漂來漂去。"
        },
        "reference": {
          "en": "Genesis 7:18",
          "zh-TW": "創世記 7:18"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 7,
          "verse": 18,
          "section": "7:17-24",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-12-20",
        "artworkPageId": "2ac035a2-d17b-80c8-8d12-e8a2440b5044",
        "artworkTitle": {
          "en": "Genesis 12:9-20",
          "zh-TW": "創世記 12:9-20"
        },
        "verse": {
          "en": "Then Pharaoh gave orders about Abram to his men, and they sent him on his way, with his wife and everything he had.",
          "zh-TW": "於是法老吩咐人將亞伯蘭和他妻子，並他所有的都送走了。"
        },
        "reference": {
          "en": "Genesis 12:20",
          "zh-TW": "創世記 12:20"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 12,
          "verse": 20,
          "section": "12:9-20",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-2-24",
        "artworkPageId": "211035a2-d17b-80f5-9e3b-d092f09af0d0",
        "artworkTitle": {
          "en": "Exodus 2:1-25",
          "zh-TW": "出埃及記 2:1-25"
        },
        "verse": {
          "en": "And God heard their groaning, and God remembered his covenant with Abraham, with Isaac, and with Jacob.",
          "zh-TW": "神聽見他們的哀聲，就記念他與亞伯拉罕、以撒、雅各所立的約。"
        },
        "reference": {
          "en": "Exodus 2:24",
          "zh-TW": "出埃及記 2:24"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 2,
          "verse": 24,
          "section": "2:1-25",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-25-21",
        "artworkPageId": "2dd035a2-d17b-805c-a8d0-e8f49f7df738",
        "artworkTitle": {
          "en": "Genesis 25:1-34",
          "zh-TW": "創世記 25:1-34"
        },
        "verse": {
          "en": "Isaac prayed to the Lord on behalf of his wife, because she was childless. The Lord answered his prayer, and his wife Rebekah became pregnant.",
          "zh-TW": "以撒因為自己的妻子不生育，就為她懇求耶和華。耶和華應允了他，他的妻子利百加就懷了孕。"
        },
        "reference": {
          "en": "Genesis 25:21",
          "zh-TW": "創世記 25:21"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 25,
          "verse": 21,
          "section": "25:1-34",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-24-27",
        "artworkPageId": "2df035a2-d17b-8020-8a3e-ebb81a5c0ffe",
        "artworkTitle": {
          "en": "Genesis 24:1-66",
          "zh-TW": "創世記 24:1-66"
        },
        "verse": {
          "en": "Praise be to the Lord, the God of my master Abraham, who has not abandoned his kindness and faithfulness to my master. As for me, the Lord has led me on the journey to the house of my master’s relatives.",
          "zh-TW": "耶和華我主人亞伯拉罕的　神是應當稱頌的，因為他不斷以慈愛和信實待我的主人；耶和華也一路引導我，到了我主人的兄弟家裡。"
        },
        "reference": {
          "en": "Genesis 24:27",
          "zh-TW": "創世記 24:27"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 24,
          "verse": 27,
          "section": "24:1-66",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-5-1",
        "artworkPageId": "211035a2-d17b-80f0-ac7a-c98d6fe24e76",
        "artworkTitle": {
          "en": "Exodus 5:1-23",
          "zh-TW": "出埃及記 5:1-23"
        },
        "verse": {
          "en": "Thus saith the Lord God of Israel, Let my people go, that they may hold a feast unto me in the wilderness.",
          "zh-TW": "耶和華─以色列的神這樣說：容我的百姓去，在曠野向我守節。"
        },
        "reference": {
          "en": "Exodus 5:1",
          "zh-TW": "出埃及記 5:1"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 5,
          "verse": 1,
          "section": "5:1-23",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-26-32",
        "artworkPageId": "2df035a2-d17b-807d-a630-fe3d29991a9d",
        "artworkTitle": {
          "en": "Genesis 26:32-35",
          "zh-TW": "創世記 26:32-35"
        },
        "verse": {
          "en": "That day Isaac’s servants came and told him about the well they had dug. They said, “We’ve found water!”",
          "zh-TW": "那一天，以撒的僕人來把他們挖井的事告訴他，說：“我們找到水了。”"
        },
        "reference": {
          "en": "Genesis 26:32",
          "zh-TW": "創世記 26:32"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 26,
          "verse": 32,
          "section": "26:32-35",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-17-7",
        "artworkPageId": "2ac035a2-d17b-80d2-ba61-fbc1aded8990",
        "artworkTitle": {
          "en": "Genesis 17:1-27",
          "zh-TW": "創世記 17:1-27"
        },
        "verse": {
          "en": "I will establish my covenant as an everlasting covenant between me and you and your descendants after you for the generations to come, to be your God and the God of your descendants after you.",
          "zh-TW": "我要與你並你世世代代的後裔堅立我的約，作永遠的約，是要作你和你後裔的神。"
        },
        "reference": {
          "en": "Genesis 17:7",
          "zh-TW": "創世記 17:7"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 17,
          "verse": 7,
          "section": "17:1-27",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-4-15",
        "artworkPageId": "2ac035a2-d17b-80b9-b425-da7d68064a0a",
        "artworkTitle": {
          "en": "Genesis 4:9-17",
          "zh-TW": "創世記 4:9-17"
        },
        "verse": {
          "en": "Then the Lord put a mark on Cain so that no one who found him would kill him.",
          "zh-TW": "耶和華就給該隱立一個記號，免得人遇見他就殺他。"
        },
        "reference": {
          "en": "Genesis 4:15",
          "zh-TW": "創世記 4:15"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 4,
          "verse": 15,
          "section": "4:9-17",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-21-22",
        "artworkPageId": "2df035a2-d17b-808e-b176-c3bf65eb7d77",
        "artworkTitle": {
          "en": "Genesis 21:22-34",
          "zh-TW": "創世記 21:22-34"
        },
        "verse": {
          "en": "God is with you in everything you do.",
          "zh-TW": "在你所作的一切事上，　神都與你同在。"
        },
        "reference": {
          "en": "Genesis 21:22",
          "zh-TW": "創世記 21:22"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 21,
          "verse": 22,
          "section": "21:22-34",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-26-13",
        "artworkPageId": "2df035a2-d17b-804f-a47a-cc469ee81da3",
        "artworkTitle": {
          "en": "Genesis 26:12-17",
          "zh-TW": "創世記 26:12-17"
        },
        "verse": {
          "en": "The man became rich, and his wealth continued to grow until he became very wealthy.",
          "zh-TW": "他就日漸昌大，越來越富有，成了個大富翁。"
        },
        "reference": {
          "en": "Genesis 26:13",
          "zh-TW": "創世記 26:13"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 26,
          "verse": 13,
          "section": "26:12-17",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-3-20",
        "artworkPageId": "213035a2-d17b-801a-b1c9-da4ef3d79b4d",
        "artworkTitle": {
          "en": "Genesis 3:7-20",
          "zh-TW": "創世記 3:7-20"
        },
        "verse": {
          "en": "And Adam called his wife's name Eve; because she was the mother of all living.",
          "zh-TW": "亞當給他妻子起名叫夏娃，因為他是眾生之母。"
        },
        "reference": {
          "en": "Genesis 3:20",
          "zh-TW": "創世記 3:20"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 3,
          "verse": 20,
          "section": "3:7-20",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-4-7",
        "artworkPageId": "213035a2-d17b-8076-8a0c-d7537fca94ea",
        "artworkTitle": {
          "en": "Genesis 4:1-8",
          "zh-TW": "創世記 4:1-8"
        },
        "verse": {
          "en": "If thou doest well, shalt thou not be accepted?",
          "zh-TW": "你若行得好，豈不蒙悅納？"
        },
        "reference": {
          "en": "Genesis 4:7",
          "zh-TW": "創世記 4:7"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 4,
          "verse": 7,
          "section": "4:1-8",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-33-11",
        "artworkPageId": "2df035a2-d17b-80eb-9851-e94140599289",
        "artworkTitle": {
          "en": "Genesis 32:1-32,33:1-20",
          "zh-TW": "創世記 32:1-32,33:1-20"
        },
        "verse": {
          "en": "Please accept the present that was brought to you, for God has been gracious to me and I have all I need.",
          "zh-TW": "請你收下我帶來給你的禮物，因為　神施恩給我，我甚麼都有了。"
        },
        "reference": {
          "en": "Genesis 33:11",
          "zh-TW": "創世記 33:11"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 33,
          "verse": 11,
          "section": "32:1-32,33:1-20",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-5-24",
        "artworkPageId": "2ac035a2-d17b-80dd-b740-deca1e474a5c",
        "artworkTitle": {
          "en": "Genesis 5:1-32",
          "zh-TW": "創世記 5:1-32"
        },
        "verse": {
          "en": "Enoch walked faithfully with God; then he was no more, because God took him away.",
          "zh-TW": "以諾與神同行，神將他取去，他就不在世了。"
        },
        "reference": {
          "en": "Genesis 5:24",
          "zh-TW": "創世記 5:24"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 5,
          "verse": 24,
          "section": "5:1-32",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-29-35",
        "artworkPageId": "2df035a2-d17b-8035-a03d-dd8dd33efdf7",
        "artworkTitle": {
          "en": "Genesis 29:1-35",
          "zh-TW": "創世記 29:1-35"
        },
        "verse": {
          "en": "This time I will praise the Lord.",
          "zh-TW": "這一次，我要讚美耶和華了。"
        },
        "reference": {
          "en": "Genesis 29:35",
          "zh-TW": "創世記 29:35"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 29,
          "verse": 35,
          "section": "29:1-35",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-20-6",
        "artworkPageId": "2df035a2-d17b-80fa-95e5-f10765687ae2",
        "artworkTitle": {
          "en": "Genesis 20:1-18",
          "zh-TW": "創世記 20:1-18"
        },
        "verse": {
          "en": "Yes, I know you did this with a clear conscience, and so I have kept you from sinning against me.",
          "zh-TW": "我也知道你作這事，是問心無愧的，所以我也阻止你，免得你得罪我。"
        },
        "reference": {
          "en": "Genesis 20:6",
          "zh-TW": "創世記 20:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 20,
          "verse": 6,
          "section": "20:1-18",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-21-2",
        "artworkPageId": "213035a2-d17b-8069-8ed1-f0a3d0630269",
        "artworkTitle": {
          "en": "Exodus 21:1-36",
          "zh-TW": "出埃及記 21:1-36"
        },
        "verse": {
          "en": "If thou buy an Hebrew servant, six years he shall serve: and in the seventh he shall go out free for nothing.",
          "zh-TW": "你若買希伯來人作奴僕，他必服事你六年；第七年他可以自由，白白的出去。"
        },
        "reference": {
          "en": "Exodus 21:2",
          "zh-TW": "出埃及記 21:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 21,
          "verse": 2,
          "section": "21:1-36",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-15-6",
        "artworkPageId": "2e0035a2-d17b-80c9-9490-f09e77b834fb",
        "artworkTitle": {
          "en": "Genesis 15:6-21",
          "zh-TW": "創世記 15:6-21"
        },
        "verse": {
          "en": "Abram believed the Lord, and he credited it to him as righteousness.",
          "zh-TW": "亞伯蘭信耶和華，耶和華就以此算為他的義了。"
        },
        "reference": {
          "en": "Genesis 15:6",
          "zh-TW": "創世記 15:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 15,
          "verse": 6,
          "section": "15:6-21",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-11-31",
        "artworkPageId": "2ac035a2-d17b-809b-aac7-de8599e2e92a",
        "artworkTitle": {
          "en": "Genesis 11:10-32",
          "zh-TW": "創世記 11:10-32"
        },
        "verse": {
          "en": "Terah took his son Abram, his grandson Lot son of Haran, and his daughter-in-law Sarai, the wife of his son Abram, and together they set out from Ur of the Chaldeans to go to Canaan. But when they came to Harran, they settled there.",
          "zh-TW": "他拉帶著他兒子亞伯蘭和他孫子哈蘭的兒子羅得，並他兒婦亞伯蘭的妻子撒萊，出了迦勒底的吾珥，要往迦南地去；他們走到哈蘭，就住在那裡。"
        },
        "reference": {
          "en": "Genesis 11:31",
          "zh-TW": "創世記 11:31"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 11,
          "verse": 31,
          "section": "11:10-32",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-16-11",
        "artworkPageId": "205035a2-d17b-81bd-9f52-e09fe32d9a76",
        "artworkTitle": {
          "en": "Genesis 16:1-16",
          "zh-TW": "創世記 16:1-16"
        },
        "verse": {
          "en": "Behold, thou art with child and shalt bear a son, and shalt call his name Ishmael; because the Lord hath heard thy affliction.",
          "zh-TW": "你如今懷孕要生一個兒子，可以給他起名叫以實瑪利，因為耶和華聽見了你的苦情。"
        },
        "reference": {
          "en": "Genesis 16:11",
          "zh-TW": "創世記 16:11"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 16,
          "verse": 11,
          "section": "16:1-16",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-21-8",
        "artworkPageId": "2df035a2-d17b-80cb-8cd2-c798644a7228",
        "artworkTitle": {
          "en": "Genesis 21:8-13",
          "zh-TW": "創世記 21:8-13"
        },
        "verse": {
          "en": "The child grew and was weaned, and on the day Isaac was weaned Abraham held a great feast.",
          "zh-TW": "孩子漸漸長大，就斷了奶。以撒斷奶的那天，亞伯拉罕擺設盛大的筵席。"
        },
        "reference": {
          "en": "Genesis 21:8",
          "zh-TW": "創世記 21:8"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 21,
          "verse": 8,
          "section": "21:8-13",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-38-28",
        "artworkPageId": "2e0035a2-d17b-8018-8285-d949113ede8c",
        "artworkTitle": {
          "en": "Genesis 38:1-30",
          "zh-TW": "創世記 38:1-30"
        },
        "verse": {
          "en": "As she was giving birth, one of them put out his hand; so the midwife took a scarlet thread and tied it on his wrist and said, “This one came out first.”",
          "zh-TW": "她正在生產的時候，一個孩子伸出一隻手來。接生婆拿了一根朱紅線，繫在他的手上，說：“這一個是先出生的。”"
        },
        "reference": {
          "en": "Genesis 38:28",
          "zh-TW": "創世記 38:28"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 38,
          "verse": 28,
          "section": "38:1-30",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-36-7",
        "artworkPageId": "2e0035a2-d17b-8091-872a-e3767567bdaa",
        "artworkTitle": {
          "en": "Genesis 36:1-43",
          "zh-TW": "創世記 36:1-43"
        },
        "verse": {
          "en": "Their possessions were too great for them to remain together; the land where they were staying could not support them both because of their livestock.",
          "zh-TW": "因為他們都有很多財物，所以不能住在一起；又因他們牲畜很多的緣故，他們寄居的地方也容不下他們。"
        },
        "reference": {
          "en": "Genesis 36:7",
          "zh-TW": "創世記 36:7"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 36,
          "verse": 7,
          "section": "36:1-43",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-39-2",
        "artworkPageId": "2e0035a2-d17b-80dc-8832-d068fc4e2013",
        "artworkTitle": {
          "en": "Genesis 39:1-23",
          "zh-TW": "創世記 39:1-23"
        },
        "verse": {
          "en": "The Lord was with Joseph so that he prospered, and he lived in the house of his Egyptian master.",
          "zh-TW": "耶和華與約瑟同在，約瑟就事事順利，住在他主人埃及人的家裡。"
        },
        "reference": {
          "en": "Genesis 39:2",
          "zh-TW": "創世記 39:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 39,
          "verse": 2,
          "section": "39:1-23",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-4-21",
        "artworkPageId": "2ac035a2-d17b-8092-a7d9-f2b48448d733",
        "artworkTitle": {
          "en": "Genesis 4:18-22",
          "zh-TW": "創世記 4:18-22"
        },
        "verse": {
          "en": "His brother’s name was Jubal; he was the father of all who play stringed instruments and pipes.",
          "zh-TW": "雅八的兄弟名叫猶八；他是一切彈琴吹簫之人的祖師。"
        },
        "reference": {
          "en": "Genesis 4:21",
          "zh-TW": "創世記 4:21"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 4,
          "verse": 21,
          "section": "4:18-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-43-23",
        "artworkPageId": "2e0035a2-d17b-8004-9446-f43ae304c080",
        "artworkTitle": {
          "en": "Genesis 42:1-38, 43:1-34",
          "zh-TW": "創世記 42:1-38, 43:1-34"
        },
        "verse": {
          "en": "Don’t be afraid. Your God, the God of your father, has given you treasure in your sacks; I received your silver.",
          "zh-TW": "你們可以放心，不要害怕，是你們的　神，你們父親的　神，把財寶賜給你們，放在你們的布袋裡。你們的銀子我早已收到了。"
        },
        "reference": {
          "en": "Genesis 43:23",
          "zh-TW": "創世記 43:23"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 43,
          "verse": 23,
          "section": "42:1-38, 43:1-34",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-47-27",
        "artworkPageId": "2e0035a2-d17b-80c4-995b-f0d68e1cca52",
        "artworkTitle": {
          "en": "Genesis 47:13-31",
          "zh-TW": "創世記 47:13-31"
        },
        "verse": {
          "en": "Now the Israelites settled in Egypt in the region of Goshen. They acquired property there and were fruitful and increased greatly in number.",
          "zh-TW": "以色列人住在埃及國的歌珊地，他們在那裡置業繁衍，人數非常眾多。"
        },
        "reference": {
          "en": "Genesis 47:27",
          "zh-TW": "創世記 47:27"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 47,
          "verse": 27,
          "section": "47:13-31",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-26-24",
        "artworkPageId": "2df035a2-d17b-80aa-ae5e-fcee9e277639",
        "artworkTitle": {
          "en": "Genesis 26:18-31",
          "zh-TW": "創世記 26:18-31"
        },
        "verse": {
          "en": "Do not be afraid, for I am with you;",
          "zh-TW": "你不要怕，因為我與你同在；"
        },
        "reference": {
          "en": "Genesis 26:24",
          "zh-TW": "創世記 26:24"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 26,
          "verse": 24,
          "section": "26:18-31",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-12-2",
        "artworkPageId": "2ac035a2-d17b-80ab-a84c-c1f3327fa84c",
        "artworkTitle": {
          "en": "Genesis 12:1-8",
          "zh-TW": "創世記 12:1-8"
        },
        "verse": {
          "en": "I will make you into a great nation,\nand I will bless you;\nI will make your name great,\nand you will be a blessing.",
          "zh-TW": "我必叫你成為大國。我必賜福給你，叫你的名為大；你也要叫別人得福。"
        },
        "reference": {
          "en": "Genesis 12:2",
          "zh-TW": "創世記 12:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 12,
          "verse": 2,
          "section": "12:1-8",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-8-22",
        "artworkPageId": "2e0035a2-d17b-808b-8f2d-f39d6dc73268",
        "artworkTitle": {
          "en": "Genesis 8:1-22",
          "zh-TW": "創世記 8:1-22"
        },
        "verse": {
          "en": "As long as the earth endures,\nseedtime and harvest,\ncold and heat,\nsummer and winter,\nday and night\nwill never cease.",
          "zh-TW": "大地尚存之日，\n播種、收割，\n寒暑、\n冬夏、\n白晝和黑夜\n必然循環不息。"
        },
        "reference": {
          "en": "Genesis 8:22",
          "zh-TW": "創世記 8:22"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 8,
          "verse": 22,
          "section": "8:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-14-14",
        "artworkPageId": "212035a2-d17b-808a-9ea5-dab4a1d1fcbf",
        "artworkTitle": {
          "en": "Exodus 14:1-31",
          "zh-TW": "出埃及記 14:1-31"
        },
        "verse": {
          "en": "The Lord shall fight for you, and ye shall hold your peace.",
          "zh-TW": "耶和華必為你們爭戰；你們只管靜默，不要作聲。"
        },
        "reference": {
          "en": "Exodus 14:14",
          "zh-TW": "出埃及記 14:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 14,
          "verse": 14,
          "section": "14:1-31",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-21-6",
        "artworkPageId": "2ac035a2-d17b-8018-b506-c07ae9735513",
        "artworkTitle": {
          "en": "Genesis 21:1-7",
          "zh-TW": "創世記 21:1-7"
        },
        "verse": {
          "en": "God has brought me laughter, and everyone who hears about this will laugh with me.",
          "zh-TW": "神使我喜笑，凡聽見的必與我一同喜笑；"
        },
        "reference": {
          "en": "Genesis 21:6",
          "zh-TW": "創世記 21:6"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 21,
          "verse": 6,
          "section": "21:1-7",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-15-1",
        "artworkPageId": "2ac035a2-d17b-804f-ac13-e01be9a27364",
        "artworkTitle": {
          "en": "Genesis 15:1-5",
          "zh-TW": "創世記 15:1-5"
        },
        "verse": {
          "en": "Do not be afraid, Abram.\nI am your shield,\nyour very great reward.",
          "zh-TW": "亞伯蘭，你不要懼怕！我是你的盾牌，必大大的賞賜你。"
        },
        "reference": {
          "en": "Genesis 15:1",
          "zh-TW": "創世記 15:1"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 15,
          "verse": 1,
          "section": "15:1-5",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-15-2",
        "artworkPageId": "212035a2-d17b-8099-a217-cd885de44310",
        "artworkTitle": {
          "en": "Exodus 15:1-27",
          "zh-TW": "出埃及記 15:1-27"
        },
        "verse": {
          "en": "The Lord is my strength and song, and he is become my salvation: he is my God, and I will prepare him an habitation; my father's God, and I will exalt him.",
          "zh-TW": "耶和華是我的力量，我的詩歌，也成了我的拯救。這是我的神，我要讚美他，是我父親的神，我要尊崇他。"
        },
        "reference": {
          "en": "Exodus 15:2",
          "zh-TW": "出埃及記 15:2"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 15,
          "verse": 2,
          "section": "15:1-27",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-18-14",
        "artworkPageId": "2e0035a2-d17b-8012-8af3-ef94bf25d97a",
        "artworkTitle": {
          "en": "Genesis 18:1-33",
          "zh-TW": "創世記 18:1-33"
        },
        "verse": {
          "en": "Is anything too hard for the Lord?",
          "zh-TW": "耶和華豈有難成的事嗎？"
        },
        "reference": {
          "en": "Genesis 18:14",
          "zh-TW": "創世記 18:14"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 18,
          "verse": 14,
          "section": "18:1-33",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-9-13",
        "artworkPageId": "2ac035a2-d17b-8003-8394-f043c3a4df49",
        "artworkTitle": {
          "en": "Genesis 9:1-19",
          "zh-TW": "創世記 9:1-19"
        },
        "verse": {
          "en": "I have set my rainbow in the clouds, and it will be the sign of the covenant between me and the earth.",
          "zh-TW": "我把虹放在雲彩中，這就可作我與地立約的記號了。"
        },
        "reference": {
          "en": "Genesis 9:13",
          "zh-TW": "創世記 9:13"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 9,
          "verse": 13,
          "section": "9:1-19",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "exodus-3-12",
        "artworkPageId": "211035a2-d17b-80aa-bbb6-efecdf8bed68",
        "artworkTitle": {
          "en": "Exodus 3:1-22",
          "zh-TW": "出埃及記 3:1-22"
        },
        "verse": {
          "en": "Certainly I will be with thee;",
          "zh-TW": "我必與你同在。"
        },
        "reference": {
          "en": "Exodus 3:12",
          "zh-TW": "出埃及記 3:12"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Exodus",
          "chapter": 3,
          "verse": 12,
          "section": "3:1-22",
          "verifiedOn": "2026-11-16"
        }
      },
      {
        "id": "genesis-1-3",
        "artworkPageId": "205035a2-d17b-812a-8b6d-cf4f11d36cbb",
        "artworkTitle": {
          "en": "Genesis 1:1-31",
          "zh-TW": "創世記 1:1-31"
        },
        "verse": {
          "en": "And God said, Let there be light: and there was light.",
          "zh-TW": "神說：要有光，就有了光。"
        },
        "reference": {
          "en": "Genesis 1:3",
          "zh-TW": "創世記 1:3"
        },
        "provenance": {
          "source": "notion-bible-artworks",
          "book": "Genesis",
          "chapter": 1,
          "verse": 3,
          "section": "1:1-31",
          "verifiedOn": "2026-11-16"
        }
      }
    ]
  }
]);
