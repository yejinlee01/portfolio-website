import type { Project } from "./archive";

type ProjectCopy = Partial<Pick<Project, "titleEn" | "summaryKo" | "summaryEn" | "bodyKo" | "bodyEn" | "year" | "locationKo" | "locationEn">>;
// Source: user-provided 포트폴리오.pdf, printed pp. 6–7, 18–19, 28–29, 36–37, 48–55.
// Only matched existing projects are enriched; publication, images and ordering stay database-owned.
export const portfolioProjectCopy: Record<string, ProjectCopy> = {
  "8ed5c01f-b7ba-410a-afb9-2012c4535266": {
    titleEn: "Altteureu: Flowing Memories",
    summaryKo: "제주의 산담·퐁낭·올레를 공간으로 풀어내어, 걷고 머무는 일상 속에서 역사를 만나고 치유하는 살아있는 메모리얼을 제안합니다.",
    summaryEn: "A living memorial that translates Jeju’s stone walls, village trees and paths into everyday spaces for encountering history, gathering and healing.",
    bodyKo: "일제강점기와 4·3 사건의 아픈 역사를 지닌 제주 대정읍, 평화대공원 내에 계획한 도서관이자 살아있는 메모리얼입니다. 하나의 기념비 대신 방문객이 직접 걷고 경험하는 세 개의 거점으로 기억의 공간을 구성했습니다.\n\n‘산담’에서 착안한 역사 아카이브는 신문을 모티프로 한 낮고 어두운 통로를 지나 사색의 정원으로 이어집니다. 개비온을 통과한 빛은 전시의 배경이 됩니다. ‘퐁낭’을 반영한 커뮤니티 거점은 나뭇잎 사이로 스며드는 빛을 닮은 지붕 아래 마을의 사랑방을 만듭니다. ‘올레’를 재해석한 리서치 거점에서는 나선형 통로를 따라 벽의 두께와 높이가 바뀌며 역사적 풍경이 점차 드러납니다.\n\n역사를 일회적인 관람의 대상이 아니라 일상과 함께 살아가는 기억으로 바라봅니다.\n\n유형: 5학년 졸업설계 프로젝트\n프로그램: 살아있는 메모리얼\n층수: 지상 1층",
    bodyEn: "Located within Jeju Peace Park in Daejeong, this library and living memorial responds to the histories of Japanese colonial rule and the Jeju April 3 Incident. Rather than a single monument, three dispersed nodes invite visitors to experience memory by walking and staying.\n\nThe historical archive draws on sandam, the stone walls around Jeju graves: a low, dark passage inspired by the sinmun opening leads to a contemplative garden, with light filtered through gabions forming a backdrop for exhibitions. The community node reinterprets the pongnang village tree, creating a shared meeting place beneath a roof of leaf-like filtered light. The research node draws on olle paths, gradually revealing the historical landscape as wall heights and thicknesses change along a spiral route.\n\nThe project treats history as a living part of everyday life and healing.\n\nType: Fifth-year graduation design project\nProgram: Living memorial\nFloors: One above ground",
    year: "2026", locationKo: "제주특별자치도 서귀포시 대정읍 상모리 일대", locationEn: "Sangmo-ri, Daejeong-eup, Seogwipo, Jeju, South Korea",
  },
  "345b8ce0-a81a-4b80-9861-242da82ec237": {
    summaryKo: "뭄바이 데오나르 매립지와 쉬바지 나가르 사이에 위생·생활·회복의 공간을 겹쳐 놓은 통합위생센터를 제안합니다.",
    summaryEn: "An integrated sanitation centre at the edge of Mumbai’s Deonar landfill, bringing spaces for cleansing, everyday life and recovery around a shared reservoir.",
    bodyKo: "뭄바이 데오나르 매립지 인근의 쉬바지 나가르 주민들은 폐기물 분류와 재활용품 수집·판매로 생계를 이어갑니다. 오염된 공기와 물, 유해 물질에 노출되어 있지만 식수·공중화장실·목욕 시설 등 기본적인 위생 기반시설은 부족합니다.\n\n매립지와 주거지의 경계에 통합위생센터인 Suvidha Centre를 계획했습니다. 인도의 전통적인 저수 공간이자 공공·종교적 장소인 Tank Ghat과, 계단을 뜻하는 Ghat을 층위로 확장한 Dhobi Ghat에서 공간의 실마리를 찾았습니다.\n\n프로그램은 ‘정결의 층’, ‘생활의 층’, ‘회복의 층’으로 구성됩니다. 주변 주택의 불규칙한 규모를 반영한 직육면체 매스가 중앙 저수조를 둘러싸고, 여러 루프형 동선이 각 층을 연결합니다.\n\n유형: 4학년 도시설계 프로젝트\n프로그램: 통합위생센터, 종교시설\n층수: 지하 1층, 지상 3층",
    bodyEn: "Residents of Shivaji Nagar near Mumbai’s Deonar landfill make their livelihoods by sorting waste and collecting recyclable materials. While exposed to polluted air, water and hazardous substances, they lack basic infrastructure such as drinking water, public toilets and bathing facilities.\n\nThe proposed Suvidha Centre sits at the boundary between the landfill and the neighbourhood. Its spatial approach draws on the Tank Ghat as a reservoir and public and religious place, and on Dhobi Ghat’s interpretation of stepped layers.\n\nThe program is organised into layers of cleansing, daily life and recovery. Rectangular volumes reflecting the irregular scale of nearby homes surround a central reservoir, connected by multiple looping circulation routes.\n\nType: Fourth-year urban design project\nProgram: Integrated sanitation centre and religious facilities\nFloors: One basement and three above ground",
    year: "2025", locationKo: "인도 뭄바이 데오나르 매립지 인근", locationEn: "Near Deonar landfill, Mumbai, India",
  },
  "8052c15a-2efd-4b57-bcaf-aa1f891cf698": {
    summaryKo: "지형을 따라 교차하는 주거동과 이를 관통하는 하나의 길로, 집과 공용공간·동네가 만나는 일상을 만듭니다.",
    summaryEn: "Intersecting housing blocks follow Sokcho’s landscape, linked by a continuous path connecting homes, shared spaces and the surrounding neighbourhood.",
    bodyKo: "길게 뻗은 대지와 자연 경관을 따라 사각형 매스를 교차 배치하고, 4·5층으로 높이를 달리해 리듬을 만들었습니다. 전체 매스를 관통하는 하나의 길은 공용시설과 각 주거 유닛으로 이어지며 입주민의 일상을 연결합니다.\n\n1층에는 어린이집과 헬스장 등 입주민과 동네 주민이 함께 사용하는 커뮤니티 시설을, 옥상에는 거주민을 위한 정원을 배치했습니다. 대부분의 주거 유닛은 경관을 충분히 누릴 수 있는 복층으로 구성하고, 각 동의 3층은 주거 프로그램에 집중했습니다.\n\n모든 층에서 ‘길’의 개념이 드러나도록 계획했으며, 중복도에도 바람과 외부를 향한 시선을 열어 답답함을 줄였습니다.\n\n유형: 3학년 주거 프로젝트\n프로그램: 주거 시설\n층수: 지상 5층",
    bodyEn: "Rectangular volumes intersect along the elongated site and landscape, with four- and five-storey heights creating a varied rhythm. A continuous path passes through the blocks, linking communal facilities and individual homes.\n\nThe ground floor accommodates facilities such as a daycare centre and gym for both residents and neighbours, while rooftop gardens offer shared outdoor space. Most homes are duplex units designed to maximise views; the third floor of each block concentrates on residential use.\n\nThe concept of a path continues on every level. Ventilation and outward views open up the double-loaded corridors and reduce their enclosed feeling.\n\nType: Third-year housing project\nProgram: Residential facilities\nFloors: Five above ground",
    year: "2024", locationKo: "강원특별자치도 속초시 교동 779-18", locationEn: "779-18 Gyo-dong, Sokcho, Gangwon, South Korea",
  },
  "ff942a92-51e6-4924-ae90-7e3b2b120ae7": {
    summaryKo: "중앙도서관과 캠퍼스를 잇는 길 위에 열람·전시·강연의 공간을 중첩한 이화여자대학교 도서관 프로젝트입니다.",
    summaryEn: "A library connector linking Ewha’s central library with the campus, combining reading, exhibitions and lectures along a shared circulation spine.",
    bodyKo: "중앙도서관과 캠퍼스의 주요 건물을 연결하는 커넥터로서 도서관을 제안합니다. 중심축을 이루는 장방형 매스를 열람실이 담긴 판형 매스가 관통합니다. 판형 매스 안에는 조용한 일반열람실을, 바깥에는 자유로운 분위기의 개방형 열람실을 배치했습니다.\n\n중앙 계단은 층을 연결하는 통로이면서 열람·전시·강연이 이루어지는 복합 공간입니다. 지하층은 층고의 변화로 다양한 공간감을 만들고, 1층의 주출입구에서 시작한 중앙 계단은 3층까지 이어집니다.\n\n2층은 개방형 학습실과 일반 학습실로 구성하며 경사지와 연결되는 부출입구를 두어 접근성을 높였습니다. 개방형 열람실에서 중앙 계단을 내려다볼 수 있고, 3층은 계단을 통해 4층 옥상정원으로 이어집니다.\n\n유형: 3학년 도서관 프로젝트\n프로그램: 도서관\n층수: 지하 1층, 지상 3층",
    bodyEn: "The library is conceived as a connector between the central library and major campus buildings. Plate-like reading-room volumes intersect a long rectangular spine. Quiet enclosed reading rooms occupy their interiors, while open reading areas create a more informal atmosphere outside them.\n\nA central stair connects the floors while accommodating reading, exhibitions and lectures. Changing ceiling heights shape the basement; from the main entrance on the first floor, the stair continues to the third floor.\n\nThe second floor combines open and enclosed study spaces with an additional entrance from the slope, improving access. Open reading areas overlook the central stair, and the third floor connects by stairs to a rooftop garden on the fourth level.\n\nType: Third-year library project\nProgram: Library\nFloors: One basement and three above ground",
    year: "2024", locationKo: "서울특별시 서대문구 대현동 11-1", locationEn: "11-1 Daehyeon-dong, Seodaemun-gu, Seoul, South Korea",
  },
  "b0f26df0-e880-435d-ad88-caf197ceb81c": {
    titleEn: "Cultivating Sahel",
    summaryKo: "기후위기와 사막화에 대응해 가볍고 유연하게 조정·확장할 수 있는 분산형 농업 클러스터를 제안합니다.",
    summaryEn: "A distributed agricultural cluster for the Sahel, exploring lightweight, adaptable architecture that supports food production and community self-reliance.",
    bodyKo: "불규칙한 강우와 기온 상승, 사막화로 식량 생산과 생계 기반이 위협받는 아프리카 사헬지대에서 출발한 프로젝트입니다. 건축의 역할을 거주 공간에서 생존과 자립을 뒷받침하는 기반으로 확장합니다.\n\n여기서 ‘가벼움’은 재료와 형태의 경량화뿐 아니라 물리적·경제적 부담을 줄이고 환경과 공동체의 필요에 따라 조정·확장할 수 있는 태도를 뜻합니다. 분산형 농업 클러스터는 식량 생산을 건축 안으로 끌어들여 공동체의 자립을 돕는 유연한 틀을 제안합니다.\n\n농작물을 보호하는 이동형 차양은 목재 프레임과 패브릭 캐노피, 바퀴로 구성됩니다. 4절 링크 장치로 캐노피 각도를 0~90도로 조절하고, 슬라이딩 레일로 천을 접거나 펼칠 수 있습니다. 하부의 석재 밸러스트는 구조를 안정시키고 바퀴는 경작지 안에서의 이동을 가능하게 합니다.\n\n유형: 공모전 프로젝트\n프로그램: 분산형 농업 클러스터\n층수: 지상 1층",
    bodyEn: "The project responds to the Sahel’s irregular rainfall, rising temperatures and desertification, which threaten food production and livelihoods. It expands architecture’s role beyond shelter to supporting survival and self-reliance.\n\nLightness refers not only to material or structural weight, but also to reducing physical and economic burdens and enabling adjustment and expansion as environmental and community needs change. A distributed agricultural cluster brings food production into architecture as a flexible framework for local self-reliance.\n\nA mobile shading system protects crops using a timber frame, fabric canopy and caster wheels. A four-bar linkage adjusts the canopy from 0 to 90 degrees, while sliding rails allow the fabric to retract or extend. Stone ballast stabilises the base, and wheels allow the structure to move across the field.\n\nType: Competition project\nProgram: Distributed agricultural cluster\nFloors: One above ground",
    year: "2025", locationKo: "아프리카 사헬지대", locationEn: "Sahel region, Africa",
  },
};

const placeholders = new Set(["", "d", "dd", "s", "ㅇ"]);
export function applyPortfolioProjectCopy<T extends Project>(project: T): T {
  const copy = portfolioProjectCopy[project.id];
  // Once the completed copy is saved in the editor, subsequent edits belong entirely to the owner.
  if (!copy || !placeholders.has(project.summaryKo.trim()) || !placeholders.has(project.summaryEn.trim())) return project;
  const next = { ...project };
  for (const [key, value] of Object.entries(copy) as [keyof ProjectCopy, string][]) {
    const current = project[key]?.trim() ?? "";
    const originalAltteureuNote = project.id === "8ed5c01f-b7ba-410a-afb9-2012c4535266" && key === "bodyKo" && current === "알뜨르 입니다.";
    if (placeholders.has(current) || originalAltteureuNote) next[key] = value;
  }
  return next;
}
