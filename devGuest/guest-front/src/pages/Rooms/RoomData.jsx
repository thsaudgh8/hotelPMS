import React from 'react'; // React 라이브러리 임포트 (JSX 사용에 필요)
// Material UI 아이콘 컴포넌트 임포트
import KingBedIcon from '@mui/icons-material/KingBed'; // 침대 아이콘
import SquareFootIcon from '@mui/icons-material/SquareFoot'; // 면적 아이콘 (기본값)
import WifiIcon from '@mui/icons-material/Wifi'; // 와이파이 아이콘
import RoomServiceIcon from '@mui/icons-material/RoomService'; // 룸서비스/라운지 아이콘
import BathtubIcon from '@mui/icons-material/Bathtub'; // 욕조 아이콘
import BusinessIcon from '@mui/icons-material/Business'; // 타워/건물 아이콘

// 특징(feature) 텍스트와 매핑될 아이콘 객체
// 객실 카드나 상세 페이지에서 특징 텍스트 옆에 아이콘을 표시하기 위해 사용
export const featureIcons = {
    "더블/트윈 베드": <KingBedIcon fontSize="small" />, // "더블/트윈 베드" 텍스트에 침대 아이콘 연결
    "킹/트윈 베드": <KingBedIcon fontSize="small" />, // "킹/트윈 베드" 텍스트에 침대 아이콘 연결
    "해온(he:on) 침구류": <KingBedIcon fontSize="small" />, // "해온(he:on) 침구류" 텍스트에 침대 아이콘 연결
    "무료 Wi-Fi": <WifiIcon fontSize="small" />, // "무료 Wi-Fi" 텍스트에 와이파이 아이콘 연결
    "르 살롱 라운지": <RoomServiceIcon fontSize="small" />, // "르 살롱 라운지" 텍스트에 룸서비스 아이콘 연결
    "클럽 라운지": <RoomServiceIcon fontSize="small" />, // "클럽 라운지" 텍스트에 룸서비스 아이콘 연결
    "독립형 욕조": <BathtubIcon fontSize="small" />, // "독립형 욕조" 텍스트에 욕조 아이콘 연결
    "메인 타워": <BusinessIcon fontSize="small" />, // "메인 타워" 텍스트에 건물 아이콘 연결
    "이그제큐티브 타워": <BusinessIcon fontSize="small" />, // "이그제큐티브 타워" 텍스트에 건물 아이콘 연결
    "default": <SquareFootIcon fontSize="small" /> // 매칭되는 아이콘이 없을 경우 사용할 기본 아이콘 (면적)
};

// 호텔 객실 정보를 담고 있는 배열
// 각 객체는 하나의 객실을 나타냄
export const rooms = [
    { 
        id: "superior-room", // 객실 고유 ID (URL 경로 등에 사용)
        name: "싱글 룸", // 객실 이름
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop", // 객실 대표 이미지 URL
        desc: "비즈니스와 여행의 여유를 동시에 만족시키는 메인 타워의 기본 객실입니다.", // 객실 설명
        features: ["메인 타워", "35㎡", "더블/트윈 베드", "무료 Wi-Fi"] // 객실의 주요 특징들을 담은 배열
    },
    { 
        id: "grand-deluxe-room",
        name: "더블 룸", 
        image: "https://images.pexels.com/photos/1743231/pexels-photo-1743231.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", 
        desc: "럭셔리한 경험에 초점을 맞춘 이그제큐티브 타워의 기본 객실입니다.", 
        features: ["이그제큐티브 타워", "40㎡", "킹/트윈 베드", "르 살롱 라운지"] 
    },
    { 
        id: "junior-suite",
        name: "패밀리 룸", 
        image: "https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1", 
        desc: "침실과 거실이 분리된 구조로 편안한 휴식과 업무가 모두 가능합니다.", 
        features: ["메인 타워", "62㎡", "거실 분리", "클럽 라운지"] 
    },
    { 
        id: "premier-room",
        name: "디럭스 룸", 
        image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop", 
        desc: "보라색 포인트 인테리어가 돋보이는 넓은 객실로, 도심의 야경을 감상할 수 있습니다.", 
        features: ["이그제큐티브 타워", "60㎡", "파노라마 시티뷰", "독립형 욕조"] 
    },
    { 
        id: "deluxe-suite",
        name: "스위트 룸", 
        image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=800&fit=crop", 
        desc: "별도의 응접실과 침실, 드레스룸을 갖춘 럭셔리 스위트입니다.", 
        features: ["이그제큐티브 타워", "76㎡", "별도 응접실", "드레스룸"] 
    },
    { 
        id: "royal-suite",
        name: "컨퍼런스 룸", 
        image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800&q=80", 
        desc: "국내외 VIP를 위한 단 하나의 최고급 객실. 별도의 회의실과 서재 등을 갖추고 있습니다.", 
        features: ["이그제큐티브 타워", "460㎡", "프라이빗 회의실", "전용 버틀러"] 
    }
];
