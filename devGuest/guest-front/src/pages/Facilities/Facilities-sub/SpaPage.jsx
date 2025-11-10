// 1. React 라이브러리와 UI 및 상태 관리에 필요한 핵심 훅(useState, useEffect)을 가져옵니다.
import React, { useState, useEffect } from 'react';
// 2. Material-UI 라이브러리에서 UI 구성 요소들을 가져옵니다.
import {
    Box, Container, Typography, Grid, Paper, Breadcrumbs, Link, Button,
    Accordion, AccordionSummary, AccordionDetails, Modal, Backdrop, Avatar, Divider,
    List, ListItem, ListItemIcon, ListItemText, styled, Fab, Fade
} from '@mui/material';
// 3. react-router-dom의 Link를 가져와 페이지 간 이동을 처리합니다.
// (MUI Link와 충돌을 피하기 위해 RouterLink라는 별칭으로 가져옵니다)
import { Link as RouterLink } from 'react-router-dom';
// 4. 요소가 뷰포트(화면)에 들어왔는지 감지하는 라이브러리입니다.
import { useInView } from 'react-intersection-observer';
// 5. 이미지 슬라이더(캐러셀)를 위한 react-slick 라이브러리와 관련 CSS 파일을 가져옵니다.
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
// 6. Material-UI 아이콘들을 가져옵니다.
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SpaIcon from '@mui/icons-material/Spa';
import HotTubIcon from '@mui/icons-material/HotTub';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FilterVintageIcon from '@mui/icons-material/FilterVintage';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import FaceRetouchingNaturalIcon from '@mui/icons-material/FaceRetouchingNatural';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// 7. --- 로컬 이미지 파일 가져오기 ---
import localBannerImage from './images/Spa-Wellness-Center-Top-Image.PNG';
import galleryImg1 from './images/Spa-Wellness-Center-Photo-Gallery-1.PNG';
import galleryImg2 from './images/Spa-Wellness-Center-Photo-Gallery-2.PNG';
import galleryImg3 from './images/Spa-Wellness-Center-Photo-Gallery-3.PNG';
import galleryImg4 from './images/Spa-Wellness-Center-Photo-Gallery-4.PNG';
import galleryImg5 from './images/Spa-Wellness-Center-Photo-Gallery-5.PNG';
import galleryImg6 from './images/Spa-Wellness-Center-Photo-Gallery-6.PNG';

// 8. --- 상수 정의 ---
const bannerImage = localBannerImage; // 상단 배너 이미지
const galleryImages = [galleryImg1, galleryImg2, galleryImg3, galleryImg4, galleryImg5, galleryImg6]; // 갤러리 이미지 배열
// CTA(Call To Action) 섹션의 배경 그라데이션 애니메이션 keyframes
const animatedGradient = {
    '@keyframes gradient': {
        '0%': { backgroundPosition: '0% 50%' },
        '50%': { backgroundPosition: '100% 50%' },
        '100%': { backgroundPosition: '0% 50%' },
    }
};

// 9. --- 재사용 가능한 컴포넌트 정의 ---

/**
 * 9-1. FadeInWhenVisible: 스크롤 시 화면에 나타날 때 부드럽게 나타나는 효과를 주는 컴포넌트
 * @param {object} props - children: 감싸는 요소, delay: 애니메이션 지연 시간(초)
 */
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    // 10. useInView 훅:
    // - ref: 감시할 DOM 요소를 지정합니다.
    // - inView: 해당 요소가 화면에 보이는지 여부(boolean)
    // - triggerOnce: true -> 한 번 나타난 후에는 다시 감지하지 않음
    // - threshold: 0.1 -> 요소가 10% 보였을 때 inView를 true로 설정
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

    return (
        <Box
            ref={ref} // 11. 이 Box가 useInView의 감시 대상이 됩니다.
            sx={{
                // 12. 'inView' 상태에 따라 투명도와 Y축 위치를 동적으로 변경
                opacity: inView ? 1 : 0, // 보이면 불투명
                transform: inView ? 'translateY(0)' : 'translateY(20px)', // 보이면 제자리, 아니면 20px 아래
                transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`, // 지연 시간(delay)을 포함한 애니메이션
            }}
        >
            {children}
        </Box>
    );
};

/**
 * 9-2. StyledSliderContainer: react-slick 슬라이더의 스타일을 커스터마이징한 컴포넌트
 * (MUI의 'styled' 유틸리티를 사용하여 CSS-in-JS 방식으로 스타일을 오버라이드합니다)
 * (고객 후기 슬라이더에서 사용)
 */
const StyledSliderContainer = styled(Box)({
    // 13. 슬라이드의 기본 스타일: 작게(0.7배) 축소되고 반투명(0.5)하게 처리됩니다.
    '.slick-slide': {
        transition: 'transform 0.5s ease, opacity 0.5s ease',
        transform: 'scale(0.7)',
        opacity: 0.5,
    },
    // 14. 중앙에 위치한 활성 슬라이드(.slick-center)의 스타일: 원래 크기(1배)와 불투명(1)
    '.slick-center': {
        transform: 'scale(1)',
        opacity: 1,
    },
    // 15. 슬라이드 목록의 패딩을 조절하여 스케일 애니메이션을 위한 상하 공간을 확보합니다.
    '.slick-list': {
        padding: '30px 0 !important',
    },
    // 16. 이전/다음 화살표 버튼을 숨깁니다.
    '.slick-prev, .slick-next': {
        display: 'none !important'
    }
});

// 17. --- 메인 페이지 컴포넌트 ---
const SpaPage = () => {
    // 18. --- 상태(State) 관리 (useState 훅) ---
    // offsetY: 현재 Y축 스크롤 위치 (패럴랙스 효과에 사용)
    const [offsetY, setOffsetY] = useState(0);
    // lightboxOpen: 갤러리 이미지 클릭 시 팝업(모달) 열림/닫힘 상태
    const [lightboxOpen, setLightboxOpen] = useState(false);
    // lightboxIndex: 팝업에 표시할 현재 이미지의 인덱스
    const [lightboxIndex, setLightboxIndex] = useState(0);
    // expandedFaq: 현재 열려있는 FAQ 아코디언 패널 (null이면 모두 닫힘)
    const [expandedFaq, setExpandedFaq] = useState(null);
    // showScrollTopButton: '맨 위로 가기' 버튼 표시 여부
    const [showScrollTopButton, setShowScrollTopButton] = useState(false);

    // 19. --- 이벤트 핸들러 함수 ---
    // 19-1. 스크롤 이벤트 핸들러
    const handleScroll = () => {
        const currentOffsetY = window.pageYOffset; // 현재 스크롤 Y 위치
        setOffsetY(currentOffsetY); // 스크롤 위치를 state에 저장
        setShowScrollTopButton(currentOffsetY > 300); // 300px 이상 스크롤하면 '맨 위로' 버튼 표시
    };
    // 19-2. 갤러리 라이트박스 열기
    const handleOpenLightbox = (index) => { setLightboxIndex(index); setLightboxOpen(true); };
    // 19-3. 갤러리 라이트박스 닫기
    const handleCloseLightbox = () => setLightboxOpen(false);
    // 19-4. 라이트박스 다음 이미지 (배열의 끝에 도달하면 처음으로 순환)
    const handleNextImage = () => setLightboxIndex((prev) => (prev + 1) % galleryImages.length);
    // 19-5. 라이트박스 이전 이미지 (배열의 처음에 도달하면 끝으로 순환)
    const handlePrevImage = () => setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    // 19-6. FAQ 항목에 마우스를 올렸을 때 (onMouseEnter)
    const handleFaqHover = (panel) => {
        setExpandedFaq(panel); // 열려있는 패널의 인덱스(또는 이름)를 state에 저장
    };
    // 19-7. '맨 위로' 버튼 클릭 시 부드럽게 스크롤
    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 20. --- 생명주기(Lifecycle) 훅 (useEffect 훅) ---
    useEffect(() => {
        // 21. 컴포넌트가 마운트(생성)될 때 'scroll' 이벤트 리스너를 window에 추가합니다.
        window.addEventListener('scroll', handleScroll);
        
        // 22. 컴포넌트가 언마운트(제거)될 때 실행될 'cleanup' 함수입니다.
        // (이벤트 리스너를 제거하여 메모리 누수를 방지합니다)
        return () => window.removeEventListener('scroll', handleScroll);
    }, []); // 23. '[]'(빈 의존성 배열): 이 useEffect는 컴포넌트가 처음 마운트될 때 한 번만 실행됩니다.

    // 24. --- 페이지에 표시될 데이터 ---
    const keyInfo = [ // 핵심 정보
        { icon: <LocationOnIcon fontSize="large" />, primary: "위치", secondary: "호텔 본관 5층" },
        { icon: <AccessTimeIcon fontSize="large" />, primary: "운영 시간", secondary: "10:00 - 22:00 (예약 필수)" },
        { icon: <SpaIcon fontSize="large" />, primary: "주요 프로그램", secondary: "바디, 페이셜, 마사지" },
        { icon: <HotTubIcon fontSize="large" />, primary: "주요 시설", secondary: "실내 풀, 수치료, 프라이빗 룸" },
    ];
    const treatments = [ // 시그니처 트리트먼트
        { icon: <FilterVintageIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "아로마테라피", description: "천연 에센셜 오일을 이용한 전신 마사지로 심신의 안정을 되찾으세요." },
        { icon: <SelfImprovementIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "딥티슈 릴렉싱", description: "뭉친 근육을 깊게 이완시켜 만성적인 피로와 통증을 완화합니다." },
        { icon: <HotTubIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "하이드로 테라피", description: "물의 치유력을 이용한 수치료 프로그램을 통해 혈액순환을 촉진하고 활력을 더합니다." },
        { icon: <FaceRetouchingNaturalIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "시그니처 페이셜", description: "개인의 피부 타입에 맞춘 최상급 제품으로 건강하고 빛나는 피부를 선사합니다." },
    ];
    const testimonials = [ // 고객 후기 (10개)
        { quote: "도심 속에서 이런 완벽한 휴식을 경험할 수 있다니 놀라워요. 테라피스트의 손길이 정말 전문적이었어요.", author: "박서준, 서울", avatar: "박" },
        { quote: "조용한 분위기와 아로마 향기 덕분에 들어서는 순간부터 힐링이 시작되는 기분이었어요. 재방문 의사 100%입니다.", author: "김나영, 인천", avatar: "김" },
        { quote: "일상의 스트레스가 모두 사라지는 경험이었습니다. 다음에는 부모님을 모시고 오고 싶네요.", author: "이정훈, 부산", avatar: "이" },
        { quote: "시설이 정말 고급스럽고 청결해서 만족스러웠습니다. 모든 것이 완벽했어요.", author: "최유리, 경기", avatar: "최" },
        { quote: "기념일이라 방문했는데, 잊지 못할 하루를 보냈습니다. 커플 스파 강력 추천해요!", author: "강민호, 서울", avatar: "강" },
        { quote: "페이셜 케어를 받았는데 피부가 즉각적으로 환해지고 촉촉해졌어요. 효과 최고!", author: "윤지수, 대전", avatar: "윤" },
        { quote: "수치료 프로그램이 독특하고 재밌었어요. 몸의 피로가 싹 풀리는 느낌입니다.", author: "송현우, 대구", avatar: "송" },
        { quote: "명상하는 듯한 평온함을 느낄 수 있는 공간입니다. 마음까지 치유받고 갑니다.", author: "백하은, 광주", avatar: "백" },
        { quote: "친구들과 함께 방문했는데 모두가 만족했습니다. 다음 모임도 여기서 하고 싶어요.", author: "임세아, 울산", avatar: "임" },
        { quote: "최고급 호텔 스파다운 서비스와 실력이었습니다. 돈이 아깝지 않은 경험이었어요.", author: "정태양, 제주", avatar: "정" },
    ];
    const faqs = [ // 자주 묻는 질문
        { question: "예약 없이 방문해도 이용이 가능한가요?", answer: "고객님의 소중한 시간을 위해 모든 프로그램은 사전 예약제로 운영되고 있습니다. 방문 전 전화 또는 온라인으로 예약 부탁드립니다." },
        { question: "커플 스파 프로그램이 있나요?", answer: "네, 커플이 함께 이용할 수 있는 프라이빗 룸과 커플 프로그램이 준비되어 있습니다. 기념일 등 특별한 날을 위한 최고의 선택이 될 것입니다." },
        { question: "스파 이용 시 준비해야 할 것이 있나요?", answer: "모든 필요한 용품(가운, 타월, 스킨케어 제품 등)이 구비되어 있으므로 편안한 마음으로 방문하시면 됩니다." },
    ];
    const etiquette = [ // 스파 에티켓
        "최상의 관리를 위해 예약 시간 15분 전까지 도착해주세요.",
        "다른 고객의 편안한 휴식을 위해 스파 내에서는 정숙을 유지해주세요.",
        "휴대폰은 무음으로 설정해주시거나 락커에 보관해주세요."
    ];

    // 25. --- react-slick 슬라이더 설정 ---
    // 25-1. 갤러리 슬라이더 설정
    const gallerySliderSettings = {
        dots: true, // 하단 점 표시
        infinite: true, // 무한 반복
        speed: 500, // 전환 속도 (ms)
        slidesToShow: 3, // 한 번에 3개 표시 (데스크탑)
        slidesToScroll: 1, // 1개씩 스크롤
        autoplay: true, // 자동 재생
        autoplaySpeed: 3000, // 3초 간격
        pauseOnHover: true, // 마우스 올리면 정지
        arrows: true, // 좌우 화살표
        responsive: [ // 반응형 설정
            { breakpoint: 1024, settings: { slidesToShow: 2 } }, // 1024px 미만
            { breakpoint: 600, settings: { slidesToShow: 1, arrows: false } } // 600px 미만
        ]
    };

    // 25-2. 고객 후기 (수직) 슬라이더 설정
    const testimonialSliderSettings = {
        dots: false, // 점 숨김
        infinite: true,
        slidesToShow: 3, // 3개 항목 동시 표시
        slidesToScroll: 1,
        vertical: true, // 26. 수직 슬라이더 활성화
        verticalSwiping: true, // 수직 스와이프 활성화
        autoplay: true,
        speed: 1000, // 1초
        autoplaySpeed: 2000, // 2초 간격
        pauseOnHover: true,
        centerMode: true, // 27. 중앙 모드 (StyledSliderContainer와 연동하여 중앙 항목 강조)
        centerPadding: '0px',
        responsive: [ // 반응형 설정
            {
                breakpoint: 900, // 900px 미만 (태블릿/모바일)
                settings: {
                    slidesToShow: 1, // 1개만 표시
                    vertical: false, // 28. 수평 슬라이더로 전환
                    verticalSwiping: false,
                }
            }
        ]
    };

    // 29. --- 컴포넌트 렌더링 ---
    return (
        <Box sx={{ bgcolor: 'grey.50' }}>
            {/* 30. --- 상단 배너 섹션 (패럴랙스 효과) --- */}
            <Box sx={{ height: { xs: '50vh', md: '60vh' }, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center' }}>
                {/* 30-1. 배경 이미지 (스크롤(offsetY)에 따라 Y축 위치가 느리게 이동) */}
                <Box sx={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundImage: `url(${bannerImage})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    // 31. 패럴랙스 효과: transform을 스크롤 값(offsetY)의 0.4배만큼 느리게, 0.0001배만큼 서서히 확대
                    transform: `translateY(${offsetY * 0.4}px) scale(${1 + offsetY * 0.0001})`,
                    zIndex: 0
                }} />
                {/* 30-2. 어두운 오버레이 (텍스트 가독성 향상) */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1 }} />
                {/* 30-3. 배너 텍스트 (FadeInWhenVisible로 감싸 스크롤 시 나타나도록 함) */}
                <FadeInWhenVisible>
                    <Box sx={{ zIndex: 2, p: 2, position: 'relative' }}>
                        <Typography variant={{ xs: 'h4', md: 'h2' }} component="h1" fontWeight={700} sx={{ textShadow: '2px 2px 8px rgba(0,0,0,0.8)', letterSpacing: { xs: '2px', md: '4px' } }}>
                            스파 & 웰니스 센터
                        </Typography>
                        <Typography variant={{ xs: 'h6', md: 'h5' }} component="p" sx={{ mt: 2, textShadow: '1px 1px 5px rgba(0,0,0,0.7)', letterSpacing: { xs: '1px', md: '2px' } }}>
                            비할 데 없는 평온함 속에서 몸과 마음의 균형을 되찾으세요.
                        </Typography>
                    </Box>
                </FadeInWhenVisible>
            </Box>

            {/* 32. --- 메인 컨텐츠 영역 --- */}
            <Box sx={{ bgcolor: 'white' }}>
                <Container sx={{ py: { xs: 6, md: 10 } }}>
                    {/* 32-1. Breadcrumbs (현재 위치 경로) */}
                    <FadeInWhenVisible>
                        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: { xs: 6, md: 8 } }}>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/">홈</Link>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/facilities">부대시설</Link>
                            <Typography color="primary">스파 & 웰니스</Typography>
                        </Breadcrumbs>
                    </FadeInWhenVisible>

                    {/* 32-2. 핵심 정보 섹션 (keyInfo 데이터 사용) */}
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

                    {/* 32-3. 시그니처 트리트먼트 섹션 (treatments 데이터 사용) */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 1, textAlign: 'center' }}>시그니처 트리트먼트</Typography>
                            <Divider sx={{ width: '80px', margin: '0 auto 48px auto', borderWidth: '2px', borderColor: 'primary.main' }} />
                            <Grid container spacing={4} justifyContent="center">
                                {treatments.map((item) => (
                                    <Grid item xs={12} sm={6} md={3} key={item.title} sx={{ display: 'flex' }}>
                                        <Paper elevation={0} sx={{ p: 3, textAlign: 'center', borderRadius: 3, height: '100%', width: '100%', bgcolor: 'grey.50', transition: 'box-shadow 0.3s, background-color 0.3s', '&:hover': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)', bgcolor: 'white' } }}>
                                            <Avatar sx={{ bgcolor: 'white', width: 64, height: 64, mx: 'auto', mb: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', transition: 'transform 0.3s ease-in-out', '&:hover': { transform: 'scale(1.1) translateY(-5px)' } }}>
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
                    
                    {/* 32-4. 포토 갤러리 슬라이더 섹션 (galleryImages 데이터 사용) */}
                    <FadeInWhenVisible>
                        <Box sx={{ mt: { xs: 6, md: 10 }, mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom fontWeight={600} sx={{ mb: 4 }}>포토 갤러리</Typography>
                            {/* 33. react-slick Slider 컴포넌트와 설정값 적용 */}
                            <Slider {...gallerySliderSettings}>
                                {galleryImages.map((img, index) => (
                                    <Box key={index} sx={{ p: 1 }}>
                                        {/* 34. 이미지 클릭 시 handleOpenLightbox 호출 */}
                                        <Box onClick={() => handleOpenLightbox(index)} sx={{ position: 'relative', height: { xs: 200, md: 250 }, borderRadius: 3, overflow: 'hidden', cursor: 'pointer', '& img': { transition: 'transform 0.4s ease' }, '&:hover img': { transform: 'scale(1.05)' }, '& .overlay': { opacity: 0, transition: 'opacity 0.4s ease' }, '&:hover .overlay': { opacity: 1 } }}>
                                            <Box component="img" loading="lazy" src={img} alt={`Gallery ${index + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            {/* 35. 호버 시 줌인 아이콘 오버레이 */}
                                            <Box className="overlay" sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <ZoomInIcon fontSize="large" />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))}
                            </Slider>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 32-5. 고객 후기 (수직 슬라이더) 섹션 (testimonials 데이터 사용) */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 }, p: { xs: 3, md: 8 }, borderRadius: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>고객 후기</Typography>
                            {/* 36. 9-2에서 정의한 StyledSliderContainer 사용 */}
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
                    
                    {/* 32-6. 스파 에티켓 섹션 (etiquette 데이터 사용) */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>스파 에티켓</Typography>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: 'grey.100' }}>
                                <List>
                                    {etiquette.map((rule, index) => (
                                        <ListItem key={index}>
                                            <ListItemIcon sx={{ minWidth: '40px' }}><CheckCircleOutlineIcon color="primary" fontSize="small" /></ListItemIcon>
                                            <ListItemText primary={rule} />
                                        </ListItem>
                                    ))}
                                </List>
                            </Paper>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 32-7. 자주 묻는 질문 (FAQ) 섹션 (faqs 데이터 사용) */}
                    <FadeInWhenVisible>
                        {/* 37. onMouseLeave: 마우스가 이 Box 영역을 떠나면 모든 아코디언을 닫습니다. */}
                        <Box sx={{ mb: { xs: 8, md: 12 } }} onMouseLeave={() => setExpandedFaq(null)}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>자주 묻는 질문</Typography>
                            {faqs.map((faq, index) => (
                                <Accordion
                                    key={index}
                                    elevation={0}
                                    sx={{ bgcolor: 'white', '&:before': { display: 'none' }, mb: 1, borderRadius: 2, '&.Mui-expanded': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)' } }}
                                    // 38. expanded: state(expandedFaq)와 현재 index가 일치할 때만 열림
                                    expanded={expandedFaq === index}
                                    // 39. onMouseEnter: 마우스를 올리면 handleFaqHover(index)를 호출하여 state를 변경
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

                    {/* 32-8. CTA(Call To Action) 섹션 (애니메이션 그라데이션 배경) */}
                    <FadeInWhenVisible>
                        <Paper elevation={0} sx={{ p: { xs: 4, md: 6 }, borderRadius: 3, color: 'white', textAlign: 'center', background: 'linear-gradient(-45deg, #001f3f, #005792, #0074D9, #39CCCC)', backgroundSize: '400% 400%', animation: 'gradient 15s ease infinite', ...animatedGradient }}>
                            <Typography variant={{ xs: 'h5', md: 'h4' }} fontWeight={600} gutterBottom>최고의 순간을 예약하세요</Typography>
                            <Typography variant="body1" sx={{ mb: 4, opacity: 0.9, maxWidth: '600px', mx: 'auto' }}>Dev Hotel에서의 완벽한 휴식과 경험이 여러분을 기다립니다.</Typography>
                            <Button
                                component={RouterLink} // react-router-dom의 Link로 작동
                                to="/booking" // /booking 경로로 이동
                                variant="contained"
                                size="large"
                                sx={{ bgcolor: 'white', color: 'primary.main', fontWeight: 'bold', py: 1.5, px: 5, borderRadius: '99px', transition: 'transform 0.2s, box-shadow 0.2s', '&:hover': { bgcolor: 'white', transform: 'translateY(-3px)', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' } }}
                            >
                                지금 예약하기
                            </Button>
                        </Paper>
                    </FadeInWhenVisible>

                    {/* 32-9. '다른 부대시설 보기' 버튼 */}
                    <FadeInWhenVisible>
                        <Box sx={{ textAlign: 'center', mt: 8 }}>
                            <Button component={RouterLink} to="/facilities" variant="outlined" size="large" sx={{ '&:hover': { bgcolor: 'primary.main', color: 'white' } }}>
                                다른 부대시설 보기
                            </Button>
                        </Box>
                    </FadeInWhenVisible>
                </Container>
            </Box>

            {/* 40. --- 갤러리 라이트박스 (Modal) --- */}
            <Modal
                open={lightboxOpen} // 41. state와 연결하여 열림/닫힘 제어
                onClose={handleCloseLightbox}
                closeAfterTransition // 닫힐 때 애니메이션
                slots={{ backdrop: Backdrop }} // 배경 클릭 시 닫기
                slotProps={{ backdrop: { timeout: 500 } }}
            >
                <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {/* 42. 현재 선택된 이미지(lightboxIndex)를 표시 */}
                    <Box sx={{ maxWidth: '90vw', maxHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Box component="img" src={galleryImages[lightboxIndex]} alt={`Gallery Full ${lightboxIndex + 1}`} sx={{ width: 'auto', height: 'auto', objectFit: 'contain', maxHeight: '90vh', maxWidth: '90vw', borderRadius: 2, boxShadow: 24 }} />
                    </Box>
                    {/* 43. 닫기, 이전, 다음 버튼 */}
                    <Button onClick={handleCloseLightbox} sx={{position: 'absolute', top: {xs: 8, md: 16}, right: {xs: 8, md: 16}, color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 0.5, borderRadius: '50%' }}><CloseIcon /></Button>
                    <Button onClick={handlePrevImage} sx={{ position: 'absolute', top: '50%', left: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowBackIosNewIcon /></Button>
                    <Button onClick={handleNextImage} sx={{ position: 'absolute', top: '50%', right: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowForwardIosIcon /></Button>
                </Box>
            </Modal>

            {/* 44. --- '맨 위로 가기' 플로팅 버튼 (Fab) --- */}
            {/* 45. Fade 애니메이션: 'showScrollTopButton' state가 true일 때만 나타남 */}
            <Fade in={showScrollTopButton}>
                <Fab color="primary" size="small" onClick={handleScrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 100 }}>
                    <KeyboardArrowUpIcon />
                </Fab>
            </Fade>
        </Box>
    );
};

export default SpaPage;