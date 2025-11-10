// 1. React 및 핵심 훅(useState, useEffect) import
import React, { useState, useEffect } from 'react';

// 2. Material-UI 컴포넌트 import (Zoom: 확대/축소 애니메이션 컴포넌트 추가)
import {
    Box, Container, Typography, Grid, Paper, Breadcrumbs, Link, Button,
    Accordion, AccordionSummary, AccordionDetails, Modal, Backdrop, Avatar, Divider,
    List, ListItem, ListItemIcon, ListItemText, Fab, Fade, styled, Zoom
} from '@mui/material';

// 3. 라우팅 및 애니메이션 라이브러리 import
import { Link as RouterLink } from 'react-router-dom'; // 페이지 이동을 위한 라우터 Link
import { useInView } from 'react-intersection-observer'; // 스크롤 시 뷰포트 감지 훅

// 4. 슬라이더(캐러셀) 라이브러리 및 CSS import
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// 5. 아이콘(Icons) import
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import MonitorWeightIcon from '@mui/icons-material/MonitorWeight';
import SpaIcon from '@mui/icons-material/Spa';
import PersonIcon from '@mui/icons-material/Person';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// 6. --- 로컬 이미지 파일 가져오기 ---
import bannerImage from './images/fitness-top.PNG';
import galleryImg1 from './images/State-of-the-art fitness center photo gallery 1.PNG';
import galleryImg2 from './images/State-of-the-art fitness center photo gallery 2.PNG';
import galleryImg3 from './images/State-of-the-art fitness center photo gallery 3.PNG';
import galleryImg4 from './images/State-of-the-art fitness center photo gallery 4.PNG';
import galleryImg5 from './images/State-of-the-art fitness center photo gallery 5.PNG';
import galleryImg6 from './images/State-of-the-art fitness center photo gallery 6.PNG';

// 7. --- 상수 (Constants) ---
const galleryImages = [galleryImg1, galleryImg2, galleryImg3, galleryImg4, galleryImg5, galleryImg6];
// CTA 버튼 배경 그라데이션 애니메이션
const animatedGradient = {
    '@keyframes gradient': {
        '0%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' }, '100%': { backgroundPosition: '0% 50%' },
    }
};
// ✅ 1. 배너 이미지에 적용할 CSS Keyframes 애니메이션 (서서히 확대)
const bannerAnimation = {
    '@keyframes zoomIn': {
        '0%': { transform: 'scale(1)' },
        '100%': { transform: 'scale(1.15)' },
    }
};

// 8. --- 재사용 컴포넌트 (Reusable Components) ---

/**
 * 8-1. FadeInWhenVisible: 스크롤 시 화면에 보일 때 부드럽게 나타나는 효과
 * (react-intersection-observer 훅 사용)
 */
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    // 9. useInView: 컴포넌트가 화면에 보이는지(inView) 감지
    // - ref: 감시할 DOM 요소에 연결
    // - triggerOnce: true -> 한 번 나타나면 다시 애니메이션하지 않음
    // - threshold: 0.1 -> 요소가 10% 보였을 때 inView를 true로 변경
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    return (
        <Box
            ref={ref} // 10. 이 Box를 감시 대상으로 설정
            sx={{
                opacity: inView ? 1 : 0, // 11. inView 값에 따라 동적으로 스타일 변경
                transform: inView ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`
            }}
        >
            {children}
        </Box>
    );
};

/**
 * 8-2. StyledSliderContainer: react-slick 슬라이더에 3D 효과를 적용하기 위한 커스텀 컴포넌트
 * (MUI의 'styled' 유틸리티 사용)
 */
// ✅ 3. 고객 후기 슬라이더 3D 효과 추가
const StyledSliderContainer = styled(Box)({
    perspective: '1000px', // 12. 3D 효과를 위한 원근감(perspective) 설정
    // '.slick-slide': 슬라이더의 각 아이템
    '.slick-slide': {
        transition: 'transform 1s ease, opacity 1s ease',
        // 13. 기본 상태: 3D 공간에서 뒤로 밀려나고(translateZ) X축으로 기울어짐
        transform: 'scale(0.7) rotateX(-30deg) translateZ(-100px)',
        opacity: 0.5,
    },
    // '.slick-center': 현재 중앙에 활성화된 아이템
    '.slick-center': {
        // 14. 활성 상태: 원래 크기와 위치로 돌아옴 (3D 효과가 풀리면서 앞으로 나오는 것처럼 보임)
        transform: 'scale(1) rotateX(0deg) translateZ(0)',
        opacity: 1,
    },
    '.slick-list': {
        padding: '30px 0 !important', // 3D 변형을 위한 상하 여백 확보
    },
    // 화살표 버튼 숨김
    '.slick-prev, .slick-next': {
        display: 'none !important'
    }
});


// 15. --- 메인 컴포넌트 (Main Component) ---
const FitnessCenterPage = () => {
    // 16. --- 상태 관리 (State Management) --- (useState 훅)
    // offsetY: 스크롤 위치. (이 코드에서는 직접 사용되진 않지만, 스크롤 이벤트 자체를 감지하는 용도)
    const [offsetY, setOffsetY] = useState(0);
    // lightboxOpen: 갤러리 이미지 클릭 시 팝업(모달) 열림/닫힘 상태
    const [lightboxOpen, setLightboxOpen] = useState(false);
    // lightboxIndex: 팝업에 표시할 현재 이미지의 인덱스
    const [lightboxIndex, setLightboxIndex] = useState(0);
    // expandedFaq: 현재 열린 FAQ 항목 (Accordion)
    const [expandedFaq, setExpandedFaq] = useState(null);
    // showScrollTopButton: '맨 위로' 버튼 표시 여부
    const [showScrollTopButton, setShowScrollTopButton] = useState(false);

    // 17. --- 이벤트 핸들러 (Event Handlers) ---
    // 스크롤 이벤트 발생 시 호출될 함수
    const handleScroll = () => {
        setOffsetY(window.pageYOffset); // 현재 Y 스크롤 위치
        setShowScrollTopButton(window.pageYOffset > 300); // 300px 이상 스크롤하면 '맨 위로' 버튼 표시
    };
    
    // 갤러리 이미지 클릭 시 팝업(라이트박스) 열기
    const handleOpenLightbox = (index) => { setLightboxIndex(index); setLightboxOpen(true); };
    // 팝업 닫기
    const handleCloseLightbox = () => setLightboxOpen(false);
    
    // 팝업에서 다음 이미지 보기 (배열 순환 로직)
    // (현재 인덱스 + 1)을 전체 이미지 개수로 나눈 나머지
    const handleNextImage = () => setLightboxIndex((prev) => (prev + 1) % galleryImages.length);
    // 팝업에서 이전 이미지 보기 (배열 순환 로직)
    // (현재 인덱스 - 1 + 전체 개수)를 전체 개수로 나눈 나머지
    const handlePrevImage = () => setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);

    // FAQ 항목에 마우스를 올렸을 때 호출 (클릭이 아님)
    const handleFaqHover = (index) => setExpandedFaq(index);

    // '맨 위로' 버튼 클릭 시 부드럽게 스크롤
    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 18. --- 생명주기 훅 (Lifecycle Hook) --- (useEffect 훅)
    useEffect(() => {
        // 19. 컴포넌트가 처음 렌더링(마운트)될 때 'scroll' 이벤트 리스너 추가
        window.addEventListener('scroll', handleScroll);
        // 20. 컴포넌트가 사라질(언마운트) 때 'scroll' 이벤트 리스너를 제거 (메모리 누수 방지)
        return () => window.removeEventListener('scroll', handleScroll);
    }, []); // 21. '[]'(빈 배열): 이 useEffect는 마운트 시 한 번만 실행됨

    // 22. --- 데이터 (Data) ---
    // (페이지 각 섹션에 표시될 정적 데이터)
    const keyInfo = [
        { icon: <LocationOnIcon fontSize="large" />, primary: "위치", secondary: "호텔 별관 3층" },
        { icon: <AccessTimeIcon fontSize="large" />, primary: "운영 시간", secondary: "24시간 운영" },
        { icon: <FitnessCenterIcon fontSize="large" />, primary: "주요 시설", secondary: "유산소, 웨이트, 프리웨이트 존" },
        { icon: <SelfImprovementIcon fontSize="large" />, primary: "추가 서비스", secondary: "요가 스튜디오, 개인 트레이닝" },
    ];
    const equipment = [
        { icon: <DirectionsRunIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "유산소 존", description: "최신형 트레드밀, 사이클, 스텝퍼 등을 통해 심폐지구력을 강화할 수 있습니다." },
        { icon: <MonitorWeightIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "웨이트 존", description: "다양한 부위를 단련할 수 있는 최고급 웨이트 머신들이 준비되어 있습니다." },
        { icon: <SpaIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "요가 & 스트레칭 존", description: "운동 전후 굳은 몸을 풀거나 요가와 명상을 즐길 수 있는 별도의 공간입니다." },
        { icon: <PersonIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "개인 트레이닝 (PT)", description: "전문 트레이너의 1:1 지도를 통해 체계적이고 효과적인 운동을 경험할 수 있습니다." },
    ];
    const testimonials = [
        { quote: "시설이 정말 최고입니다. 이렇게 다양한 기구가 있는 호텔 헬스장은 처음이에요. 관리도 완벽하네요!", author: "김철수, 서울", avatar: "김" },
        { quote: "아침 요가 클래스 덕분에 여행의 피로가 싹 풀렸어요. 상쾌한 하루의 시작이었습니다.", author: "박영희, 부산", avatar: "박" },
        { quote: "24시간 운영해서 시간에 구애받지 않고 운동할 수 있다는 점이 가장 큰 장점 같아요.", author: "이민준, 인천", avatar: "이" },
        { quote: "개인 PT를 받았는데, 트레이너님이 정말 전문적이고 친절하게 가르쳐주셔서 대만족입니다!", author: "최지아, 대구", avatar: "최" },
        { quote: "스트레칭 존이 따로 마련되어 있어서 운동 전후로 몸 풀기에 너무 좋았습니다. 세심한 배려가 느껴져요.", author: "정다은, 광주", avatar: "정" },
        { quote: "창 밖으로 보이는 뷰를 보면서 러닝머신을 뛰니 시간 가는 줄 몰랐습니다. 최고의 유산소 경험!", author: "윤현우, 대전", avatar: "윤" },
    ];
    const faqs = [
        { question: "운동복이나 운동화 대여가 가능한가요?", answer: "네, 운동복과 운동화는 유료로 대여 가능합니다. 사이즈별로 준비되어 있으니 데스크에 문의해주세요." },
        { question: "개인 트레이닝(PT)은 어떻게 신청하나요?", answer: "개인 트레이닝은 사전 예약제로 운영됩니다. 피트니스 센터 데스크 또는 객실 내 전화를 통해 문의 및 예약이 가능합니다." },
        { question: "샤워 시설이 있나요?", answer: "네, 피트니스 센터 내에 남/녀 샤워 시설 및 락커가 완비되어 있습니다. 타월과 기본적인 샤워용품도 함께 제공됩니다." },
    ];
    const safetyRules = [ // 안전 수칙 데이터
        "운동 전 가벼운 스트레칭으로 부상을 예방하세요.",
        "사용하신 운동기구는 제자리에 정리해주세요.",
        "다른 이용객을 배려하여 무리한 소음이나 행동은 삼가주세요.",
        "운동 중 어지러움이나 통증이 느껴지면 즉시 중단하고 휴식을 취하세요."
    ];

    // 23. --- react-slick 슬라이더 설정 ---
    // 23-1. 갤러리 슬라이더 설정
    const gallerySliderSettings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        responsive: [ // 반응형 설정
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 600, settings: { slidesToShow: 1 } }
        ]
    };

    // 23-2. 고객 후기 (수직) 슬라이더 설정
    const testimonialSliderSettings = {
        dots: false,
        infinite: true,
        slidesToShow: 3, // 수직으로 3개 동시 표시
        slidesToScroll: 1,
        vertical: true, // 24. 수직 모드 활성화
        verticalSwiping: true, // 수직 스와이프 활성화
        autoplay: true,
        speed: 1000,
        autoplaySpeed: 2500,
        centerMode: true, // 25. 중앙 모드 (StyledSliderContainer의 3D 효과와 연동)
        centerPadding: '0px',
        responsive: [
            {
                breakpoint: 900, // 900px 미만 화면(모바일/태블릿)
                settings: {
                    slidesToShow: 1,
                    vertical: false, // 26. 수평 모드로 변경
                    verticalSwiping: false,
                }
            }
        ]
    };

    // 27. --- 렌더링 (Rendering) ---
    return (
        <Box sx={{ bgcolor: 'grey.50' }}>
            {/* 28. --- 상단 배너 섹션 --- */}
            <Box sx={{ height: '60vh', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center' }}>
                <Box sx={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundImage: `url(${bannerImage})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    zIndex: 0,
                    // ✅ 1. 배너 애니메이션 적용 (20초 동안, 무한 반복, 반대 방향으로도 재생)
                    animation: 'zoomIn 20s ease-in-out infinite alternate',
                    ...bannerAnimation // 29. keyframes 객체 주입
                }} />
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1 }} />
                {/* 30. 스크롤 시 나타나는 FadeInWhenVisible 컴포넌트로 텍스트 감싸기 */}
                <FadeInWhenVisible>
                    <Box sx={{ zIndex: 2, p: 2, position: 'relative' }}>
                        <Typography variant={{ xs: 'h4', md: 'h2' }} component="h1" fontWeight={700} sx={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}>
                            최첨단 피트니스 센터
                        </Typography>
                        <Typography variant={{ xs: 'h6', md: 'h5' }} component="p" sx={{ mt: 2, textShadow: '1px 1px 3px rgba(0,0,0,0.7)' }}>
                            여행 중에도 건강한 라이프스타일을 유지하세요.
                        </Typography>
                    </Box>
                </FadeInWhenVisible>
            </Box>

            {/* 31. --- 메인 콘텐츠 섹션 --- */}
            <Box sx={{ bgcolor: 'white' }}>
                <Container sx={{ py: { xs: 6, md: 10 } }}>
                    {/* 31-1. Breadcrumbs (현재 위치 경로) */}
                    <FadeInWhenVisible>
                        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: { xs: 6, md: 8 } }}>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/">홈</Link>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/facilities">부대시설</Link>
                            <Typography color="primary">피트니스 센터</Typography>
                        </Breadcrumbs>
                    </FadeInWhenVisible>

                    {/* 31-2. 핵심 정보 카드 섹션 */}
                    <FadeInWhenVisible>
                        <Grid container spacing={2} sx={{ mb: { xs: 8, md: 12 } }} justifyContent="center">
                            {keyInfo.map((item) => (
                                <Grid xs={12} sm={6} md={3} key={item.primary}>
                                    {/* ✅ 2. 주요 정보 카드 호버 효과 개선 */}
                                    {/* 32. 'sx' prop 내의 '&:hover' 가상 클래스를 사용하여 동적 스타일링 */}
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: { xs: 2, md: 3 }, textAlign: 'center', borderRadius: 3, height: '100%',
                                            transition: 'transform 0.3s, box-shadow 0.3s, background-color 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-8px)', // 위로 살짝 이동
                                                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
                                                backgroundColor: 'white',
                                                // 33. 중첩 선택자: 호버 시 자식 요소의 스타일 변경
                                                '& .MuiTypography-h6': { // 'primary' 텍스트
                                                    color: 'primary.main'
                                                },
                                                '& .MuiSvgIcon-root': { // 아이콘
                                                    color: 'primary.main'
                                                }
                                            }
                                        }}
                                    >
                                        <Box color="primary.main" mb={1.5}>{item.icon}</Box>
                                        <Typography variant="h6" fontWeight={600}>{item.primary}</Typography>
                                        <Typography variant="body2" color="text.secondary">{item.secondary}</Typography>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </FadeInWhenVisible>

                    {/* 31-3. 운동 기구 및 시설 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 1, textAlign: 'center' }}>주요 운동 기구 및 시설</Typography>
                            <Divider sx={{ width: '80px', margin: '0 auto 48px auto', borderWidth: '2px', borderColor: 'primary.main' }} />
                            <Grid container spacing={4} justifyContent="center">
                                {equipment.map((item) => (
                                    <Grid xs={12} sm={6} md={3} key={item.title}>
                                        <Paper elevation={0} sx={{ p: 3, textAlign: 'center', borderRadius: 3, height: '100%', bgcolor: 'grey.50', transition: 'box-shadow 0.3s, background-color 0.3s', '&:hover': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)', bgcolor: 'white' } }}>
                                            <Avatar sx={{ bgcolor: 'white', width: 64, height: 64, mx: 'auto', mb: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                                {item.icon}
                                            </Avatar>
                                            <Typography variant="h6" fontWeight={600}>{item.title}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{item.description}</Typography>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 31-4. 포토 갤러리 슬라이더 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mt: { xs: 6, md: 10 }, mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom fontWeight={600} sx={{ mb: 4 }}>포토 갤러리</Typography>
                            {/* 34. react-slick Slider 컴포넌트 (설정값 적용) */}
                            <Slider {...gallerySliderSettings}>
                                {galleryImages.map((img, index) => (
                                    <Box key={index} sx={{ p: 1 }}>
                                        {/* 35. 클릭 시 라이트박스 열기 (handleOpenLightbox) */}
                                        <Box onClick={() => handleOpenLightbox(index)} sx={{ position: 'relative', height: 250, borderRadius: 3, overflow: 'hidden', cursor: 'pointer', '& img': { transition: 'transform 0.4s ease' }, '&:hover img': { transform: 'scale(1.05)' }, '& .overlay': { opacity: 0, transition: 'opacity 0.4s ease' }, '&:hover .overlay': { opacity: 1 } }}>
                                            <Box component="img" src={img} alt={`Gallery ${index + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            {/* 36. 호버 시 줌인 아이콘 오버레이 */}
                                            <Box className="overlay" sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <ZoomInIcon fontSize="large" />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))}
                            </Slider>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 31-5. 1:1 PT (CTA) 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, background: `linear-gradient(135deg, #001f3f, #005792)`, color: 'white' }}>
                                <Grid container spacing={4} alignItems="center">
                                    <Grid xs={12} md={8}>
                                        <Typography variant="h4" fontWeight={600} gutterBottom>1:1 개인 트레이닝</Typography>
                                        <Typography variant="body1" sx={{ opacity: 0.9 }}>
                                            전문 트레이너와 함께 당신만의 운동 목표를 달성해보세요. 체계적인 분석과 맞춤형 프로그램으로 최고의 운동 효과를 경험할 수 있습니다.
                                        </Typography>
                                    </Grid>
                                    <Grid xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                                        <Button variant="contained" size="large" sx={{ bgcolor: 'white', color: 'primary.main', fontWeight: 'bold', '&:hover': { bgcolor: '#f0f0f0' } }}>
                                            PT 문의 및 예약
                                        </Button>
                                    </Grid>
                                </Grid>
                            </Paper>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 31-6. 고객 후기 (3D 슬라이더) 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 }, p: { xs: 3, md: 8 }, borderRadius: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>고객 후기</Typography>
                            {/* 37. ✅ 3에서 정의한 3D 효과가 적용된 StyledSliderContainer 사용 */}
                            <StyledSliderContainer sx={{ height: { xs: 250, md: 400 } }}>
                                <Slider {...testimonialSliderSettings}>
                                    {testimonials.map((item, index) => (
                                        <Box key={index} sx={{ p: 2 }}>
                                            <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, height: '100%', position: 'relative', overflow: 'visible', bgcolor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}>
                                                <FormatQuoteIcon color="primary" sx={{ fontSize: { xs: 40, md: 60 }, opacity: 0.1, position: 'absolute', top: '-15px', left: '-10px', transform: 'rotate(-15deg)' }} />
                                                <Typography variant="body2" sx={{ mb: 2, fontStyle: 'italic' }}>"{item.quote}"</Typography>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                                    <Typography variant="caption" fontWeight={700} sx={{ mr: 1.5 }}>- {item.author}</Typography>
                                                    <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28, fontSize: '0.8rem' }}>{item.avatar}</Avatar>
                                                </Box>
                                            </Paper>
                                        </Box>
                                    ))}
                                </Slider>
                            </StyledSliderContainer>
                        </Box>
                    </FadeInWhenVisible>
                    
                    {/* 31-7. 안전 및 이용수칙 섹션 (List) */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>안전 및 이용수칙</Typography>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: 'grey.100' }}>
                                <List>
                                    {safetyRules.map((rule, index) => (
                                        <ListItem key={index}>
                                            <ListItemIcon sx={{ minWidth: '40px' }}><CheckCircleOutlineIcon color="primary" fontSize="small" /></ListItemIcon>
                                            <ListItemText primary={rule} />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 31-8. FAQ (Accordion) 섹션 */}
                    <FadeInWhenVisible>
                        {/* 38. onMouseLeave: 마우스가 영역을 떠나면 모든 Accordion을 닫음 */}
                        <Box sx={{ mb: { xs: 8, md: 12 } }} onMouseLeave={() => setExpandedFaq(null)}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>자주 묻는 질문</Typography>
                            {faqs.map((faq, index) => (
                                <Accordion
                                    key={index}
                                    elevation={0}
                                    sx={{ bgcolor: 'white', '&:before': { display: 'none' }, mb: 1, borderRadius: 2, '&.Mui-expanded': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)' } }}
                                    // 39. expanded: state(expandedFaq)와 현재 index가 일치할 때만 열림
                                    expanded={expandedFaq === index}
                                    // 40. onMouseEnter: 마우스 진입 시 handleFaqHover(index) 호출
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

                    {/* 31-9. CTA (Call to Action) 섹션 */}
                    <FadeInWhenVisible>
                        <Paper elevation={0} sx={{ p: { xs: 4, md: 6 }, borderRadius: 3, color: 'white', textAlign: 'center', background: 'linear-gradient(-45deg, #001f3f, #005792, #0074D9, #39CCCC)', backgroundSize: '400% 400%', animation: 'gradient 15s ease infinite', ...animatedGradient }}>
                            <Typography variant="h4" fontWeight={600} gutterBottom>최고의 컨디션을 유지하세요</Typography>
                            <Typography variant="body1" sx={{ mb: 4, opacity: 0.9, maxWidth: '600px', mx: 'auto' }}>Dev Hotel에서의 완벽한 휴식은 건강한 에너지로부터 시작됩니다.</Typography>
                            <Button
                                component={RouterLink}
                                to="/booking"
                                variant="contained"
                                size="large"
                                sx={{
                                    bgcolor: 'white', color: 'primary.main', fontWeight: 'bold', py: 1.5, px: 5, borderRadius: '99px',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': { bgcolor: 'white', transform: 'translateY(-3px)', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }
                                }}
                            >
                                지금 예약하기
                            </Button>
                        </Paper>
                    </FadeInWhenVisible>

                    {/* 31-10. 다른 부대시설 보기 버튼 */}
                    <FadeInWhenVisible>
                        <Box sx={{ textAlign: 'center', mt: 8 }}>
                            <Button component={RouterLink} to="/facilities" variant="outlined" size="large" sx={{ '&:hover': { bgcolor: 'primary.main', color: 'white' } }}>
                                다른 부대시설 보기
                            </Button>
                        </Box>
                    </FadeInWhenVisible>
                </Container>
            </Box>

            {/* 41. --- 갤러리 라이트박스 (Modal) --- */}
            <Modal
                open={lightboxOpen} // 42. state와 연결하여 열림/닫힘 제어
                onClose={handleCloseLightbox}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{ backdrop: { timeout: 500 } }}
            >
                <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {/* 43. 현재 선택된 이미지(lightboxIndex)를 표시 */}
                    <Box sx={{ maxWidth: '90vw', maxHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Box component="img" src={galleryImages[lightboxIndex]} alt={`Gallery Full ${lightboxIndex + 1}`} sx={{ width: 'auto', height: 'auto', objectFit: 'contain', maxHeight: '90vh', maxWidth: '90vw', borderRadius: 2, boxShadow: 24 }} />
                    </Box>
                    {/* 닫기, 이전, 다음 버튼 */}
                    <Button onClick={handleCloseLightbox} sx={{ position: 'absolute', top: { xs: 8, md: 16 }, right: { xs: 8, md: 16 }, color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': { background: 'rgba(0,0,0,0.7)' }, zIndex: 5, minWidth: 0, p: 0.5, borderRadius: '50%' }}><CloseIcon /></Button>
                    <Button onClick={handlePrevImage} sx={{ position: 'absolute', top: '50%', left: { xs: 8, md: 16 }, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': { background: 'rgba(0,0,0,0.7)' }, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowBackIosNewIcon /></Button>
                    <Button onClick={handleNextImage} sx={{ position: 'absolute', top: '50%', right: { xs: 8, md: 16 }, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': { background: 'rgba(0,0,0,0.7)' }, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowForwardIosIcon /></Button>
                </Box>
            </Modal>

            {/* 44. --- "맨 위로" 플로팅 버튼 --- */}
            {/* ✅ 4. "맨 위로" 버튼 효과 개선 (Zoom과 Fade를 중첩하여 사용) */}
            {/* 45. 'Zoom' 애니메이션으로 버튼이 나타나고 'Fade'로 부드럽게 보이도록 함 */}
            <Zoom in={showScrollTopButton}>
                <Fade in={showScrollTopButton}>
                    <Fab color="primary" size="small" onClick={handleScrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 100 }}>
                        <KeyboardArrowUpIcon />
                    </Fab>
                </Fade>
            </Zoom>
        </Box>
    );
};

export default FitnessCenterPage;