// 1. React 라이브러리와 UI 및 상태 관리에 필요한 핵심 훅(useState, useEffect)을 가져옵니다.
import React, { useState, useEffect } from 'react';
// 2. Material-UI 라이브러리에서 UI 구성 요소들을 가져옵니다.
// (레이아웃, 타이포그래피, 상호작용 컴포넌트 등)
import {
    Box, Container, Typography, Grid, Paper, Breadcrumbs, Link, Button,
    Accordion, AccordionSummary, AccordionDetails, Modal, Backdrop, Avatar, Divider,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, styled, Fab, Fade
} from '@mui/material';
// 3. react-router-dom의 Link를 가져와 페이지 간 이동을 처리합니다.
// (MUI의 Link 컴포넌트와 구별하기 위해 RouterLink로 이름을 변경하여 가져옵니다)
import { Link as RouterLink } from 'react-router-dom';
// 4. 요소가 뷰포트(화면)에 들어왔는지 감지하는 라이브러리입니다. (스크롤 애니메이션용)
import { useInView } from 'react-intersection-observer';
// 5. 이미지 슬라이더(캐러셀)를 위한 react-slick 라이브러리와 관련 CSS 파일을 가져옵니다.
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// 6. 아이콘(Icons) import
// (페이지 곳곳에서 사용될 MUI 아이콘들)
import NavigateNextIcon from '@mui/icons-material/NavigateNext'; // Breadcrumbs 구분자
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import SettingsInputComponentIcon from '@mui/icons-material/SettingsInputComponent';
import CallIcon from '@mui/icons-material/Call';
import EmailIcon from '@mui/icons-material/Email';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'; // Accordion (FAQ) 아이콘
import FormatQuoteIcon from '@mui/icons-material/FormatQuote'; // 고객 후기 인용부호
import ZoomInIcon from '@mui/icons-material/ZoomIn'; // 갤러리 호버 아이콘
import CloseIcon from '@mui/icons-material/Close'; // 모달 닫기
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew'; // 라이트박스 이전
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos'; // 라이트박스 다음
import OndemandVideoIcon from '@mui/icons-material/OndemandVideo';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import RoomServiceIcon from '@mui/icons-material/RoomService';
import WifiIcon from '@mui/icons-material/Wifi';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'; // 맨 위로 가기 버튼

// 7. --- 로컬 이미지 파일 가져오기 ---
// (웹팩/Vite 같은 번들러가 이 경로를 처리하여 실제 이미지 파일을 로드합니다)
import localBannerImage from './images/Business Center & Event Hall Top Image.jpg';
import galleryImg1 from './images/Business Center & Event Hall Top Photo Gallery 1.jpg';
import galleryImg2 from './images/Business Center & Event Hall Top Photo Gallery 2.jpg';
import galleryImg3 from './images/Business Center & Event Hall Top Photo Gallery 3.jpg';
import galleryImg4 from './images/Business Center & Event Hall Top Photo Gallery 4.jpg';
import galleryImg5 from './images/Business Center & Event Hall Top Photo Gallery 5.jpg';
import galleryImg6 from './images/Business Center & Event Hall Top Photo Gallery 6.jpg';

// 8. --- 상수 (Constants) ---
// (컴포넌트 내에서 사용할 상수 데이터를 정의합니다)
const bannerImage = localBannerImage; // 상단 배너 이미지
const galleryImages = [galleryImg1, galleryImg2, galleryImg3, galleryImg4, galleryImg5, galleryImg6]; // 갤러리 이미지 배열

// 9. CSS @keyframes를 MUI의 'sx' prop에서 사용하기 위해 객체로 정의합니다.
// (CTA 배너의 배경 그라데이션 애니메이션에 사용)
const animatedGradient = {
    '@keyframes gradient': {
        '0%': { backgroundPosition: '0% 50%' },
        '50%': { backgroundPosition: '100% 50%' },
        '100%': { backgroundPosition: '0% 50%' },
    }
};

// 10. --- 재사용 컴포넌트 (Reusable Components) ---

/**
 * 10-1. FadeInWhenVisible: 스크롤 시 화면에 보일 때 부드럽게 나타나는 효과를 주는 컴포넌트
 * @param {ReactNode} children - 이 컴포넌트로 감쌀 자식 요소들
 * @param {number} delay - 애니메이션 시작 지연 시간 (초 단위)
 */
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    // 11. useInView 훅:
    // 'ref'를 감시할 DOM 요소에 연결합니다.
    // 'inView'는 해당 요소가 화면에 보이는지(true) 아닌지(false)를 나타냅니다.
    // 'triggerOnce: true' : 한 번 나타난 후에는 다시 감지하지 않습니다. (애니메이션 반복 방지)
    // 'threshold: 0.1' : 요소가 10% 보였을 때 'inView'를 true로 설정합니다.
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

    return (
        <Box
            ref={ref} // 12. 이 Box가 감시 대상이 됩니다.
            sx={{
                // 13. 'inView' 상태에 따라 투명도와 위치를 동적으로 변경합니다.
                opacity: inView ? 1 : 0, // 보이면 불투명(1), 안 보이면 투명(0)
                transform: inView ? 'translateY(0)' : 'translateY(20px)', // 보이면 제자리, 안 보이면 20px 아래
                transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s` // 부드러운 전환 효과 (delay 적용)
            }}
        >
            {children}
        </Box>
    );
};

// 14. react-slick 슬라이더의 스타일을 커스터마이징한 컴포넌트입니다.
// (MUI의 'styled' 유틸리티를 사용하여 CSS 클래스를 오버라이드합니다)
// (고객 후기 슬라이더에서 사용)
const StyledSliderContainer = styled(Box)({
    // 15. slick-slide: 모든 슬라이드 아이템
    '.slick-slide': {
        transition: 'transform 0.5s ease, opacity 0.5s ease',
        transform: 'scale(0.7)', // 기본적으로 작게
        opacity: 0.5, // 기본적으로 반투명
    },
    // 16. slick-center: 현재 중앙에 위치한 슬라이드 아이템
    '.slick-center': {
        transform: 'scale(1)', // 원래 크기로
        opacity: 1, // 불투명하게
    },
    // 17. slick-list: 슬라이드 아이템들을 감싸는 영역
    '.slick-list': {
        padding: '30px 0 !important', // 위아래 여백을 주어 스케일 애니메이션 공간 확보
    },
    // 18. slick-prev, slick-next: 좌우 화살표 버튼
    '.slick-prev, .slick-next': {
        display: 'none !important' // 화살표 숨김 (수직 슬라이더이므로)
    }
});


// 19. --- 메인 컴포넌트 (Main Component) ---
const BusinessCenterPage = () => {
    // 20. --- 상태 관리 (State Management) --- (useState 훅)
    // (컴포넌트의 동적인 데이터를 관리합니다)
    const [lightboxOpen, setLightboxOpen] = useState(false); // 갤러리 라이트박스(모달) 열림/닫힘 상태
    const [lightboxIndex, setLightboxIndex] = useState(0); // 라이트박스에 표시할 현재 이미지 인덱스
    const [expandedFaq, setExpandedFaq] = useState(null); // 현재 열려있는 FAQ 항목 (Accordion)
    const [offsetY, setOffsetY] = useState(0); // 윈도우 스크롤 Y축 위치 (패럴랙스 효과용)
    const [showScrollTopButton, setShowScrollTopButton] = useState(false); // '맨 위로' 버튼 표시 여부

    // 21. --- 이벤트 핸들러 (Event Handlers) ---
    // (사용자 상호작용(스크롤, 클릭 등)을 처리하는 함수들)

    // 스크롤 이벤트 핸들러
    const handleScroll = () => {
        const currentOffsetY = window.pageYOffset; // 현재 스크롤 Y 위치
        setOffsetY(currentOffsetY); // 22. 스크롤 위치를 state에 저장 (패럴랙스 효과에 사용)
        setShowScrollTopButton(currentOffsetY > 300); // 23. 300px 이상 스크롤하면 '맨 위로' 버튼 표시
    };

    // 라이트박스 열기 핸들러 (갤러리 이미지 클릭 시)
    const handleOpenLightbox = (index) => {
        setLightboxIndex(index); // 클릭한 이미지의 인덱스를 state에 저장
        setLightboxOpen(true); // 라이트박스 모달을 열기
    };
    // 라이트박스 닫기 핸들러
    const handleCloseLightbox = () => setLightboxOpen(false);

    // 24. FAQ 항목 호버(마우스 올리기) 핸들러
    // (클릭이 아닌 호버로 Accordion을 열기 위한 로직)
    const handleFaqHover = (panel) => {
        setExpandedFaq(panel); // 호버된 패널의 인덱스(또는 이름)를 state에 저장
    };

    // 라이트박스 다음 이미지 보기
    const handleNextImage = () => {
        // (현재 인덱스 + 1)을 전체 이미지 개수로 나눈 나머지를 사용 (배열 끝에서 처음으로 순환)
        setLightboxIndex((prev) => (prev + 1) % galleryImages.length);
    };
    // 라이트박스 이전 이미지 보기
    const handlePrevImage = () => {
        // (현재 인덱스 - 1 + 전체 개수)를 전체 개수로 나눈 나머지 (배열 처음에서 끝으로 순환)
        setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    };
    // '맨 위로' 버튼 클릭 핸들러
    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' }); // 부드럽게 맨 위로 스크롤
    };

    // 25. --- 라이프사이클 훅 (Lifecycle Hooks) --- (useEffect 훅)
    useEffect(() => {
        // 26. 컴포넌트가 마운트될 때(처음 렌더링될 때) 스크롤 이벤트 리스너를 추가합니다.
        window.addEventListener('scroll', handleScroll);

        // 27. 컴포넌트가 언마운트될 때(사라질 때) 이벤트 리스너를 정리(제거)합니다.
        // (메모리 누수를 방지하기 위해 매우 중요합니다)
        return () => window.removeEventListener('scroll', handleScroll);
    }, []); // 28. 빈 배열 '[]'은 이 useEffect가 마운트 시 한 번만 실행되도록 합니다.

    // 29. --- 데이터 (Data) ---
    // (페이지의 각 섹션에서 사용할 정적 데이터들)
    const keyInfo = [
        { icon: <LocationOnIcon fontSize="large" />, primary: "위치", secondary: "호텔 별관 1층, 2층" },
        { icon: <AccessTimeIcon fontSize="large" />, primary: "운영 시간", secondary: "매일 09:00 - 18:00" },
        { icon: <BusinessCenterIcon fontSize="large" />, primary: "주요 시설", secondary: "대연회장, 회의실, 라운지" },
        { icon: <SettingsInputComponentIcon fontSize="large" />, primary: "주요 서비스", secondary: "A/V, 케이터링, 이벤트 기획" },
    ];
    const services = [
        { icon: <OndemandVideoIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "최첨단 A/V 시스템", description: "대형 스크린, 빔 프로젝터, 고품질 음향 장비 등 최신 시청각 시스템을 완비했습니다." },
        { icon: <RoomServiceIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "고품격 케이터링", description: "호텔 셰프가 정성껏 준비한 커피 브레이크, 오찬, 만찬 등 맞춤형 메뉴를 제공합니다." },
        { icon: <DesignServicesIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "전문 이벤트 기획", description: "성공적인 행사를 위해 전문 이벤트 플래너가 기획부터 실행까지 모든 과정을 지원합니다." },
        { icon: <WifiIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "초고속 인터넷", description: "모든 공간에서 안정적인 초고속 유/무선 인터넷을 무료로 이용하실 수 있습니다." },
    ];
    const capacityData = [ // 수용 인원 테이블 데이터
        { room: '대연회장 (Grand Hall)', size: '350m²', theater: 300, classroom: 200, banquet: 150 },
        { room: '미팅룸 A (Rose)', size: '80m²', theater: 50, classroom: 30, banquet: 25 },
        { room: '미팅룸 B (Lily)', size: '60m²', theater: 40, classroom: 25, banquet: 20 },
        { room: '보드룸 (Boardroom)', size: '40m²', theater: 12, classroom: 12, banquet: 10 },
    ];
    const testimonials = [ // 고객 후기 데이터
        { quote: "덕분에 중요한 컨퍼런스를 성공적으로 마칠 수 있었습니다. 완벽한 시설과 전문적인 지원에 깊은 감사를 드립니다.", author: "김민준, Tech Innovations CEO", avatar: "김" },
        // ... (나머지 후기 데이터)
        { quote: "모든 참석자가 만족한 행사였습니다. 특히 케이터링 서비스와 신속한 문제 해결 능력이 인상적이었습니다.", author: "박서연, Global Marketing 팀장", avatar: "박" },
        { quote: "세미나 장소로 이만한 곳이 없네요. 교통도 편리하고 시설도 최신이라 다음에도 이용할 계획입니다.", author: "이현우, 한국인사관리협회", avatar: "이" },
        { quote: "직원분들의 친절한 응대 덕분에 행사를 잘 치렀습니다. 다음 분기 워크숍도 이곳에서 진행하고 싶습니다.", author: "최지아, 스타트업 A사", avatar: "최" },
        { quote: "대연회장 음향 시설이 정말 좋아서 발표에 집중할 수 있었습니다. 최고의 선택이었어요.", author: "윤태영, IT 컨설턴트", avatar: "윤" },
        { quote: "소규모 보드 미팅을 진행했는데, 프라이빗하고 고급스러운 분위기가 아주 만족스러웠습니다.", author: "강하윤, B 투자그룹", avatar: "강" },
        { quote: "깔끔한 시설과 맛있는 음료, 디저트까지 완벽한 비즈니스 미팅이었습니다.", author: "송지훈, 프리랜서 디자이너", avatar: "송" },
        { quote: "온라인 웨비나를 진행했는데, 인터넷 속도도 안정적이고 기술 지원도 완벽했습니다.", author: "한예슬, 온라인 교육 플랫폼", avatar: "한" },
        { quote: "주차 지원이 잘 되어있어 외부 손님들을 모시기에 전혀 불편함이 없었습니다.", author: "정재민, C 기업 총무팀", avatar: "정" },
        { quote: "행사 내내 세심하게 신경 써주셔서 감사합니다. 기대 이상의 경험이었습니다.", author: "백승호, 국제의료학회", avatar: "백" },
    ];
    const faqs = [ // FAQ 데이터
        { question: "최소 대관 인원은 몇 명인가요?", answer: "소규모 미팅을 위한 10인실부터 최대 300명까지 수용 가능한 대연회장까지 다양하게 준비되어 있습니다. 행사 규모에 맞춰 최적의 공간을 제안해 드립니다." },
        { question: "주차 공간은 충분한가요?", answer: "호텔 지하 주차장을 이용하실 수 있으며, 행사 참석객에게는 무료 주차를 지원해 드립니다. 대규모 행사의 경우 발렛 파킹 서비스도 추가로 이용 가능합니다." },
        { question: "외부 음식 반입이 가능한가요?", answer: "행사의 품격을 위해 호텔 셰프가 직접 준비하는 고품격 케이터링 서비스를 제공하고 있으며, 외부 음식 반입은 원칙적으로 제한됩니다. 특별한 요청 사항은 담당자와 협의해 주시기 바랍니다." },
    ];

    // 30. --- 슬라이더 설정 (react-slick) ---

    // 30-1. 포토 갤러리 슬라이더 설정
    const gallerySliderSettings = {
        dots: true, // 하단 점 표시
        infinite: true, // 무한 반복
        speed: 500, // 전환 속도
        slidesToShow: 3, // 한 번에 보여줄 슬라이드 수 (데스크탑)
        slidesToScroll: 1, // 한 번에 넘길 슬라이드 수
        autoplay: true, // 자동 재생
        autoplaySpeed: 3000, // 자동 재생 간격 (3초)
        pauseOnHover: true, // 마우스 올리면 정지
        arrows: true, // 좌우 화살표 표시
        responsive: [ // 31. 반응형 설정
            {
                breakpoint: 1024, // 1024px 미만
                settings: { slidesToShow: 2 } // 2개 표시
            },
            {
                breakpoint: 600, // 600px 미만
                settings: { slidesToShow: 1, arrows: false } // 1개 표시, 화살표 숨김
            }
        ]
    };

    // 30-2. 고객 후기 (수직) 슬라이더 설정
    const testimonialSliderSettings = {
        dots: false, // 점 숨김
        infinite: true,
        slidesToShow: 3, // 한 번에 3개 표시 (수직이므로 3줄)
        slidesToScroll: 1,
        vertical: true, // 32. 수직 슬라이더로 설정
        verticalSwiping: true, // 수직 스와이프 활성화
        autoplay: true,
        speed: 1000, // 전환 속도 (1초)
        autoplaySpeed: 2000, // 자동 재생 간격 (2초)
        pauseOnHover: true,
        centerMode: true, // 33. 중앙 모드 (StyledSliderContainer와 연계하여 중앙 항목 강조)
        centerPadding: '0px', // 중앙 모드 패딩 없음
        responsive: [
            {
                breakpoint: 900, // 900px 미만 (모바일/태블릿)
                settings: {
                    slidesToShow: 1, // 1개만 표시
                    vertical: false, // 34. 수평 슬라이더로 변경
                    verticalSwiping: false,
                }
            }
        ]
    };

    // 35. --- 렌더링 (Rendering) ---
    // (실제 화면에 그려질 JSX)
    return (
        <Box sx={{ bgcolor: 'grey.50' }}>
            {/* 36. --- 상단 배너 섹션 (패럴랙스 효과) --- */}
            <Box sx={{ height: { xs: '50vh', md: '60vh' }, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center' }}>
                {/* 36-1. 배경 이미지 (패럴랙스 적용) */}
                <Box sx={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundImage: `url(${bannerImage})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    // 37. 패럴랙스 효과: 스크롤(offsetY)에 따라 Y축 이동 및 스케일(확대)
                    transform: `translateY(${offsetY * 0.4}px) scale(${1 + offsetY * 0.0001})`,
                    zIndex: 0
                }} />
                {/* 36-2. 어두운 오버레이 */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 31, 63, 0.6)', zIndex: 1 }} />
                {/* 36-3. 배너 텍스트 (스크롤 애니메이션 적용) */}
                <FadeInWhenVisible>
                    <Box sx={{ zIndex: 2, p: 2, position: 'relative' }}>
                        <Typography variant={{ xs: 'h4', md: 'h2' }} component="h1" fontWeight={700} sx={{ textShadow: '1px 1px 4px rgba(0,0,0,0.5)', letterSpacing: '0.05em' }}>
                            비즈니스 센터 & 이벤트 홀
                        </Typography>
                        <Typography variant={{ xs: 'h6', md: 'h5' }} component="p" sx={{ mt: 2, textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }}>
                            성공적인 비즈니스와 잊지 못할 이벤트를 위한 최적의 공간.
                        </Typography>
                    </Box>
                </FadeInWhenVisible>
            </Box>

            {/* 38. --- 메인 컨텐츠 영역 --- */}
            <Box sx={{ bgcolor: 'white' }}>
                <Container sx={{ py: { xs: 6, md: 10 } }}>
                    {/* 38-1. Breadcrumbs (현재 위치 경로) */}
                    <FadeInWhenVisible>
                        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: { xs: 6, md: 8 } }}>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/">홈</Link>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/facilities">부대시설</Link>
                            <Typography color="primary">비즈니스 센터</Typography>
                        </Breadcrumbs>
                    </FadeInWhenVisible>

                    {/* 38-2. 핵심 정보 섹션 (위치, 시간 등) */}
                    <FadeInWhenVisible>
                        <Grid container spacing={2} sx={{ mb: { xs: 8, md: 12 } }} justifyContent="center">
                            {keyInfo.map((item) => (
                                <Grid item xs={12} sm={6} md={3} key={item.primary} sx={{ display: 'flex' }}>
                                    <Paper elevation={0} sx={{ p: {xs: 2, md: 3}, textAlign: 'center', borderRadius: 3, height: '100%', width: '100%', transition: 'transform 0.3s, box-shadow 0.3s', '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' } }}>
                                        <Box color="primary.main" mb={1.5}>{item.icon}</Box>
                                        <Typography variant="h6" fontWeight={600}>{item.primary}</Typography>
                                        <Typography variant="body2" color="text.secondary">{item.secondary}</Typography>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </FadeInWhenVisible>

                    {/* 38-3. 상세 서비스 안내 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 1, textAlign: 'center' }}>상세 서비스 안내</Typography>
                            <Divider sx={{ width: '80px', margin: '0 auto 48px auto', borderWidth: '2px', borderColor: 'primary.main' }} />
                            <Grid container spacing={4} justifyContent="center">
                                {services.map((service) => (
                                    <Grid item xs={12} sm={6} md={3} key={service.title} sx={{ display: 'flex' }}>
                                        <Paper elevation={0} sx={{ p: 3, textAlign: 'center', borderRadius: 3, height: '100%', width: '100%', bgcolor: 'grey.50', transition: 'box-shadow 0.3s, background-color 0.3s', '&:hover': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)', bgcolor: 'white' } }}>
                                            <Avatar sx={{ bgcolor: 'white', width: 64, height: 64, mx: 'auto', mb: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', transition: 'transform 0.3s ease-in-out', '&:hover': { transform: 'scale(1.1) translateY(-5px)' } }}>
                                                {service.icon}
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={600}>{service.title}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{service.description}</Typography>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    </FadeInWhenVisible>
                    
                    {/* 38-4. 수용 인원 테이블 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, textAlign: 'center' }}>공간별 수용 인원</Typography>
                            <Divider sx={{ width: '80px', margin: '0 auto 48px auto', borderWidth: '2px', borderColor: 'primary.main' }} />
                            <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid #e0e0e0' }}>
                                {/* 39. TableContainer: 모바일에서 테이블이 넘칠 경우 가로 스크롤 생성 */}
                                <TableContainer sx={{ overflowX: 'auto' }}>
                                    <Table>
                                        <TableHead sx={{ bgcolor: 'grey.100' }}>
                                            <TableRow>
                                                {/* whiteSpace: 'nowrap' : 줄바꿈 방지 */}
                                                <TableCell sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>공간명</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>면적</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>극장식</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>강의식</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>연회식</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {capacityData.map((row) => (
                                                <TableRow key={row.room} sx={{ '&:last-child td, &:last-child th': { border: 0 }, '&:hover': { bgcolor: 'grey.50' } }}>
                                                    <TableCell component="th" scope="row" sx={{ whiteSpace: 'nowrap' }}>{row.room}</TableCell>
                                                    <TableCell align="right">{row.size}</TableCell>
                                                    <TableCell align="right">{row.theater}</TableCell>
                                                    <TableCell align="right">{row.classroom}</TableCell>
                                                    <TableCell align="right">{row.banquet}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Paper>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 38-5. 포토 갤러리 슬라이더 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mt: { xs: 6, md: 10 }, mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom fontWeight={600} sx={{ mb: 4 }}>포토 갤러리</Typography>
                            {/* 40. react-slick 슬라이더 컴포넌트 */}
                            <Slider {...gallerySliderSettings}>
                                {galleryImages.map((img, index) => (
                                    <Box key={index} sx={{ p: 1 }}>
                                        {/* 41. 클릭 시 라이트박스를 여는 핸들러 연결 */}
                                        <Box onClick={() => handleOpenLightbox(index)} sx={{ position: 'relative', height: { xs: 200, md: 250 }, borderRadius: 3, overflow: 'hidden', cursor: 'pointer', '& img': { transition: 'transform 0.4s ease' }, '&:hover img': { transform: 'scale(1.05)' }, '& .overlay': { opacity: 0, transition: 'opacity 0.4s ease' }, '&:hover .overlay': { opacity: 1 } }}>
                                            <Box component="img" loading="lazy" src={img} alt={`Gallery ${index + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            {/* 42. 호버 시 나타나는 오버레이 (CSS 클래스 + 'sx' prop 혼용) */}
                                            <Box className="overlay" sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <ZoomInIcon fontSize="large" />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))}
                            </Slider>
                        </Box>
                    </FadeInWhenVisible>
                    
                    {/* 38-6. 고객 후기 (수직 슬라이더) 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 }, p: { xs: 3, md: 8 }, borderRadius: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>고객 후기</Typography>
                            {/* 43. 스타일이 커스텀된 StyledSliderContainer 사용 */}
                            <StyledSliderContainer>
                                <Slider {...testimonialSliderSettings}>
                                    {testimonials.map((item, index) => (
                                        <Box key={index} sx={{ p: 2 }}>
                                            <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 2, height: '100%', position: 'relative', overflow: 'visible', bgcolor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}>
                                                <FormatQuoteIcon color="primary" sx={{ fontSize: 60, opacity: 0.1, position: 'absolute', top: '-15px', left: '-5px', transform: 'rotate(-15deg)' }} />
                                                <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic', minHeight: '80px' }}>"{item.quote}"</Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                                    <Typography variant="subtitle2" fontWeight={700} sx={{ mr: 2 }}>- {item.author}</Typography>
                                                    <Avatar sx={{ bgcolor: 'primary.main' }}>{item.avatar}</Avatar>
                                                </Box>
                                            </Paper>
                                        </Box>
                                    ))}
                                </Slider>
                            </StyledSliderContainer>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 38-7. FAQ (Accordion) 섹션 */}
                    <FadeInWhenVisible>
                        {/* 44. 마우스가 Box 영역을 떠나면 모든 Accordion을 닫습니다 (handleFaqHover(null)) */}
                        <Box sx={{ mb: { xs: 8, md: 12 } }} onMouseLeave={() => setExpandedFaq(null)}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>자주 묻는 질문</Typography>
                            {faqs.map((faq, index) => (
                                <Accordion
                                    key={index}
                                    elevation={0}
                                    sx={{ bgcolor: 'white', '&:before': { display: 'none' }, mb: 1, borderRadius: 2, '&.Mui-expanded': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)' } }}
                                    // 45. 'expanded' prop: state 값(expandedFaq)과 현재 인덱스가 일치할 때 true가 되어 열림
                                    expanded={expandedFaq === index}
                                    // 46. 'onMouseEnter' prop: 마우스가 올라가면 handleFaqHover를 호출하여 state 변경
                                    onMouseEnter={() => handleFaqHover(index)}
                                >
                                    <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ transition: 'transform 0.3s', transform: expandedFaq === index ? 'rotate(180deg)' : 'rotate(0deg)' }} />}>
                                        <Typography fontWeight={600}>{faq.question}</Typography>
                                    </AccordionSummary>
                                    <AccordionDetails><Typography color="text.secondary">{faq.answer}</Typography></AccordionDetails>
                                </Accordion>
                            ))}
                        </Box>
                    </FadeInWhenVisible>

                    {/* 38-8. CTA (Call to Action) 섹션 */}
                    <FadeInWhenVisible>
                        <Paper elevation={0} sx={{ p: { xs: 4, md: 6 }, borderRadius: 3, color: 'white', textAlign: 'center', background: 'linear-gradient(-45deg, #001f3f, #005792, #0074D9, #39CCCC)', backgroundSize: '400% 400%', animation: 'gradient 15s ease infinite', ...animatedGradient }}>
                            <Typography variant="h4" fontWeight={600} gutterBottom>행사를 계획하고 계신가요?</Typography>
                            <Typography variant="body1" sx={{ mb: 4, opacity: 0.9, maxWidth: '600px', mx: 'auto' }}>성공적인 행사를 위해 저희 전문가 팀이 처음부터 끝까지 함께하겠습니다.</Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                                <Button variant="contained" size="large" sx={{ bgcolor: 'white', color: 'primary.main', fontWeight: 'bold', '&:hover': { bgcolor: '#f0f0f0', transform: 'translateY(-2px)' }, transition: 'transform 0.2s' }} startIcon={<CallIcon />}>02-1234-5678</Button>
                                <Button variant="outlined" size="large" sx={{ color: 'white', borderColor: 'white', '&:hover': { borderColor: '#f0f0f0', bgcolor: 'rgba(255,255,255,0.1)', transform: 'translateY(-2px)' }, transition: 'transform 0.2s' }} startIcon={<EmailIcon />}>온라인 문의하기</Button>
                            </Box>
                        </Paper>
                    </FadeInWhenVisible>

                    {/* 38-9. 다른 부대시설 보기 버튼 */}
                    <FadeInWhenVisible>
                        <Box sx={{ textAlign: 'center', mt: 8 }}>
                            <Button component={RouterLink} to="/facilities" variant="outlined" size="large" sx={{ '&:hover': { bgcolor: 'primary.main', color: 'white' } }}>
                                다른 부대시설 보기
                            </Button>
                        </Box>
                    </FadeInWhenVisible>
                </Container>
            </Box>

            {/* 47. --- 갤러리 라이트박스 모달 --- */}
            <Modal
                open={lightboxOpen} // 48. state와 연결
                onClose={handleCloseLightbox} // 닫기 핸들러 연결
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{ backdrop: { timeout: 500 } }}
            >
                <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Box sx={{ maxWidth: '90vw', maxHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {/* 49. 현재 state(lightboxIndex)에 맞는 이미지를 표시 */}
                        <Box component="img" src={galleryImages[lightboxIndex]} alt={`Gallery view ${lightboxIndex + 1}`} sx={{ width: 'auto', height: 'auto', objectFit: 'contain', maxHeight: '90vh', maxWidth: '90vw', borderRadius: 2, boxShadow: 24 }} />
                    </Box>
                    {/* 모달 닫기 버튼 */}
                    <Button onClick={handleCloseLightbox} sx={{position: 'absolute', top: {xs: 8, md: 16}, right: {xs: 8, md: 16}, color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 0.5, borderRadius: '50%' }}><CloseIcon /></Button>
                    {/* 이전 이미지 버튼 */}
                    <Button onClick={handlePrevImage} sx={{ position: 'absolute', top: '50%', left: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowBackIosNewIcon /></Button>
                    {/* 다음 이미지 버튼 */}
                    <Button onClick={handleNextImage} sx={{ position: 'absolute', top: '50%', right: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowForwardIosIcon /></Button>
                </Box>
            </Modal>

            {/* 50. --- '맨 위로 가기' 플로팅 버튼 --- */}
            <Fade in={showScrollTopButton}>
                <Fab color="primary" size="small" onClick={handleScrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 100 }}>
                    <KeyboardArrowUpIcon />
                </Fab>
            </Fade>
        </Box>
    );
};

export default BusinessCenterPage;