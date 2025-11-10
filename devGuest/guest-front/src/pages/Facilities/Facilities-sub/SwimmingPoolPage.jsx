// 1. React 라이브러리와 필요한 훅 가져오기
import React, { useState, useEffect } from 'react';

// 2. Material-UI 컴포넌트 가져오기 (각 컴포넌트의 상세 설명은 생략)
import {
    Box, Container, Typography, Grid, Paper, Breadcrumbs, Link, Button,
    Accordion, AccordionSummary, AccordionDetails, Modal, Backdrop, Avatar, Divider,
    List, ListItem, ListItemIcon, ListItemText, styled, Fab, Fade
} from '@mui/material';

// 3. react-router-dom Link 가져오기
import { Link as RouterLink } from 'react-router-dom';

// 4. react-intersection-observer 훅 가져오기 (스크롤 애니메이션용)
import { useInView } from 'react-intersection-observer';

// 5. react-slick 슬라이더 및 CSS 가져오기
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// 6. Material-UI 아이콘 가져오기 (각 아이콘 설명 생략)
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DeckIcon from '@mui/icons-material/Deck';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import LocalBarIcon from '@mui/icons-material/LocalBar';
import NightsStayIcon from '@mui/icons-material/NightsStay';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// 7. --- 로컬 이미지 파일 가져오기 ---
import localBannerImage from './images/Rooftop-infinity-pool-top-image.jpg';
import galleryImg1 from './images/Hotel-Pool-Photo-Gallery 1.PNG';
import galleryImg2 from './images/Hotel-Pool-Photo-Gallery 2.PNG';
import galleryImg3 from './images/Hotel-Pool-Photo-Gallery 3.PNG';
import galleryImg4 from './images/Hotel-Pool-Photo-Gallery 4.PNG';
import galleryImg5 from './images/Hotel-Pool-Photo-Gallery 5.PNG';
import galleryImg6 from './images/Hotel-Pool-Photo-Gallery 6.PNG';

// 8. --- 상수 정의 ---
const bannerImage = localBannerImage; // 상단 배너 이미지 경로
const galleryImages = [galleryImg1, galleryImg2, galleryImg3, galleryImg4, galleryImg5, galleryImg6]; // 갤러리 이미지 배열
// CTA 섹션 배경 그라데이션 애니메이션 keyframes
const animatedGradient = {
    '@keyframes gradient': {
        '0%': { backgroundPosition: '0% 50%' },
        '50%': { backgroundPosition: '100% 50%' },
        '100%': { backgroundPosition: '0% 50%' },
    }
};

// 9. --- 재사용 가능한 컴포넌트 정의 ---

/**
 * 9-1. FadeInWhenVisible: 스크롤 시 화면에 요소가 보일 때 페이드인 효과 적용
 */
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    // 10. useInView 훅으로 요소가 화면에 보이는지 감지
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    return (
        <Box
            ref={ref} // 11. 감시할 DOM 요소 설정
            sx={{
                opacity: inView ? 1 : 0, // 12. 보이면 불투명, 안 보이면 투명
                transform: inView ? 'translateY(0)' : 'translateY(20px)', // 13. 보이면 제자리, 안 보이면 아래로 20px 이동
                transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`, // 14. 애니메이션 효과 설정 (지연 시간 포함)
            }}
        >
            {children}
        </Box>
    );
};

/**
 * 9-2. StyledSliderContainer: 고객 후기 슬라이더 스타일 커스터마이징
 */
const StyledSliderContainer = styled(Box)({
    // 기본 슬라이드 스타일 (작게, 반투명)
    '.slick-slide': {
        transition: 'transform 0.5s ease, opacity 0.5s ease',
        transform: 'scale(0.7)',
        opacity: 0.5,
    },
    // 중앙 활성 슬라이드 스타일 (원래 크기, 불투명)
    '.slick-center': {
        transform: 'scale(1)',
        opacity: 1,
    },
    // 슬라이드 목록 패딩 (애니메이션 공간 확보)
    '.slick-list': {
        padding: '30px 0 !important',
    },
    // 화살표 숨김
    '.slick-prev, .slick-next': {
        display: 'none !important'
    }
});

// 15. --- 메인 페이지 컴포넌트 (SwimmingPoolPage) ---
const SwimmingPoolPage = () => {
    // 16. --- 상태(State) 관리 (useState 훅) ---
    const [offsetY, setOffsetY] = useState(0); // 현재 Y 스크롤 위치 (패럴랙스 효과용)
    const [lightboxOpen, setLightboxOpen] = useState(false); // 갤러리 라이트박스(모달) 열림/닫힘 상태
    const [lightboxIndex, setLightboxIndex] = useState(0); // 라이트박스에 표시할 이미지 인덱스
    const [expandedFaq, setExpandedFaq] = useState(null); // 현재 열려있는 FAQ 아코디언 패널
    const [showScrollTopButton, setShowScrollTopButton] = useState(false); // '맨 위로 가기' 버튼 표시 여부

    // 17. --- 이벤트 핸들러 함수 ---
    // 스크롤 시 호출될 함수
    const handleScroll = () => {
        const currentOffsetY = window.pageYOffset;
        setOffsetY(currentOffsetY); // 스크롤 위치 업데이트
        setShowScrollTopButton(currentOffsetY > 300); // 300px 이상 스크롤 시 버튼 표시
    };
    // 라이트박스 열기 (이미지 인덱스와 함께)
    const handleOpenLightbox = (index) => { setLightboxIndex(index); setLightboxOpen(true); };
    // 라이트박스 닫기
    const handleCloseLightbox = () => setLightboxOpen(false);
    // 라이트박스 다음 이미지 보기 (순환)
    const handleNextImage = () => setLightboxIndex((prev) => (prev + 1) % galleryImages.length);
    // 라이트박스 이전 이미지 보기 (순환)
    const handlePrevImage = () => setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
    // FAQ 항목에 마우스 호버 시 해당 아코디언 열기
    const handleFaqHover = (index) => setExpandedFaq(index);
    // '맨 위로 가기' 버튼 클릭 시 부드럽게 스크롤
    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 18. --- 생명주기(Lifecycle) 훅 (useEffect 훅) ---
    useEffect(() => {
        // 19. 컴포넌트 마운트 시 스크롤 이벤트 리스너 추가
        window.addEventListener('scroll', handleScroll);
        // 20. 컴포넌트 언마운트 시 스크롤 이벤트 리스너 제거 (메모리 누수 방지)
        return () => window.removeEventListener('scroll', handleScroll);
    }, []); // 21. 빈 배열: 마운트 시 한 번만 실행

    // 22. --- 페이지에 표시될 데이터 ---
    const keyInfo = [ // 핵심 정보 (위치, 시간 등)
        { icon: <LocationOnIcon fontSize="large" />, primary: "위치", secondary: "호텔 본관 25층 (루프탑)" },
        { icon: <AccessTimeIcon fontSize="large" />, primary: "운영 시간", secondary: "매일 09:00 - 22:00" },
        { icon: <DeckIcon fontSize="large" />, primary: "주요 시설", secondary: "인피니티 풀, 선베드, 카바나" },
        { icon: <InfoOutlinedIcon fontSize="large" />, primary: "이용 안내", secondary: "호텔 투숙객 전용" },
    ];
    const highlights = [ // 수영장의 특별한 경험
        { icon: <WbSunnyIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "탁 트인 도심 전망", description: "낮에는 눈부신 햇살 아래, 밤에는 화려한 야경을 감상하며 수영을 즐겨보세요." },
        { icon: <LocalBarIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "풀사이드 바", description: "다양하고 신선한 음료와 스낵으로 휴식의 즐거움을 더할 수 있습니다." },
        { icon: <NightsStayIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "낭만적인 야간 수영", description: "별빛 아래에서 즐기는 야간 수영은 잊지 못할 로맨틱한 경험을 선사합니다." },
        { icon: <DeckIcon sx={{ fontSize: 32, color: 'primary.main' }} />, title: "프라이빗 카바나", description: "독립된 공간에서 누구의 방해도 받지 않고 편안한 휴식을 만끽할 수 있습니다." },
    ];
    const testimonials = [ // 고객 후기
        { quote: "루프탑 풀에서 바라보는 도시의 야경은 정말 환상적이었어요. 인생 최고의 경험이었습니다!", author: "김지훈, 서울", avatar: "김" },
        // ... (나머지 후기 데이터)
        { quote: "칵테일을 마시며 선베드에 누워있으니 모든 스트레스가 사라지는 기분이었어요. 강력 추천합니다.", author: "박수민, 부산", avatar: "박" },
        { quote: "직원분들이 정말 친절했고 시설도 깨끗해서 좋았습니다. 다음에 또 방문하고 싶어요.", author: "이하나, 인천", avatar: "이" },
        { quote: "밤에 하는 수영이 이렇게 로맨틱할 줄 몰랐어요. 연인과 함께 오면 최고의 장소일 것 같아요.", author: "최준영, 대구", avatar: "최" },
        { quote: "도심 한복판에서 이런 여유를 느낄 수 있다는 게 믿기지 않네요. 완벽한 휴식이었습니다.", author: "정다은, 광주", avatar: "정" },
        { quote: "풀사이드 바에서 주문한 칵테일과 음식이 정말 맛있었어요. 분위기 맛집 인정합니다!", author: "윤현우, 대전", avatar: "윤" },
    ];
    const faqs = [ // 자주 묻는 질문
        { question: "수건은 제공되나요?", answer: "네, 모든 수영장 이용객에게 깨끗한 타월이 무료로 제공됩니다." },
        { question: "안전요원이 있나요?", answer: "네, 운영 시간 동안 전문 자격증을 갖춘 안전요원이 상주하여 고객님의 안전을 책임집니다." },
        { question: "외부 음식물 반입이 가능한가요?", answer: "외부 음식 및 음료 반입은 제한됩니다. 다양한 메뉴가 준비된 풀사이드 바를 이용해 주시기 바랍니다." },
    ];
    const safetyRules = [ // 안전 수칙
        "수영장 입수 전 반드시 샤워를 해주세요.",
        "수영장 내에서는 다이빙 및 과격한 행동을 삼가주세요.",
        "어린이는 반드시 보호자와 함께 동반해야 합니다.",
        "음주 후 수영장 이용은 안전을 위해 제한될 수 있습니다."
    ];

    // 23. --- react-slick 슬라이더 설정 ---
    // 23-1. 고객 후기 (수직) 슬라이더 설정
    const testimonialSliderSettings = {
        dots: false, // 하단 점 숨김
        infinite: true, // 무한 반복
        slidesToShow: 3, // 한 번에 3개 표시
        slidesToScroll: 1, // 한 번에 1개씩 스크롤
        vertical: true, // 수직 모드
        verticalSwiping: true, // 수직 스와이프
        autoplay: true, // 자동 재생
        speed: 1000, // 전환 속도 (1초)
        autoplaySpeed: 2000, // 자동 재생 간격 (2초)
        centerMode: true, // 중앙 항목 강조 모드
        centerPadding: '0px', // 중앙 모드 패딩 없음
        responsive: [ // 반응형 설정
            {
                breakpoint: 900, // 900px 미만 화면
                settings: {
                    slidesToShow: 1, // 1개만 표시
                    vertical: false, // 수평 모드로 전환
                    verticalSwiping: false,
                }
            }
        ]
    };

    // 23-2. 갤러리 슬라이더 설정
    const gallerySliderSettings = {
        dots: true, // 하단 점 표시
        infinite: true,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 2500, // 자동 재생 간격 (2.5초)
        responsive: [ // 반응형 설정
            {
                breakpoint: 1024, // 1024px 미만
                settings: { slidesToShow: 2 } // 2개 표시
            },
            {
                breakpoint: 600, // 600px 미만
                settings: { slidesToShow: 1 } // 1개 표시
            }
        ]
    };

    // 24. --- 컴포넌트 렌더링 (JSX) ---
    return (
        <Box sx={{ bgcolor: 'grey.50' }}>
            {/* 25. --- 상단 배너 섹션 (패럴랙스 효과) --- */}
            <Box sx={{ height: { xs: '50vh', md: '60vh' }, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', textAlign: 'center' }}>
                {/* 배경 이미지: 스크롤 시 느리게 움직임 (offsetY * 0.4) */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: `url(${bannerImage})`, backgroundSize: 'cover', backgroundPosition: 'center', transform: `translateY(${offsetY * 0.4}px)`, zIndex: 0 }} />
                {/* 어두운 오버레이 */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1 }} />
                {/* 배너 텍스트 (스크롤 시 페이드인) */}
                <FadeInWhenVisible>
                    <Box sx={{ position: 'relative', zIndex: 2, p: 2 }}>
                        <Typography variant={{ xs: 'h4', md: 'h2' }} component="h1" fontWeight={700} sx={{ textShadow: '1px 1px 4px rgba(0,0,0,0.7)' }}>루프탑 인피니티 풀</Typography>
                        <Typography variant={{ xs: 'h6', md: 'h5' }} component="p" sx={{ mt: 2, textShadow: '1px 1px 3px rgba(0,0,0,0.7)' }}>도심 속 오아시스, 하늘과 맞닿은 수영장에서 최고의 휴식을 경험하세요.</Typography>
                    </Box>
                </FadeInWhenVisible>
            </Box>

            {/* 26. --- 메인 컨텐츠 영역 --- */}
            <Box sx={{ bgcolor: 'white' }}>
                <Container sx={{ py: { xs: 6, md: 10 } }}>
                    {/* 26-1. Breadcrumbs (현재 경로) */}
                    <FadeInWhenVisible>
                        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: { xs: 6, md: 8 } }}>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/">홈</Link>
                            <Link component={RouterLink} underline="hover" color="text.primary" to="/facilities">부대시설</Link>
                            <Typography color="primary">수영장</Typography>
                        </Breadcrumbs>
                    </FadeInWhenVisible>

                    {/* 26-2. 핵심 정보 카드 섹션 */}
                    <FadeInWhenVisible>
                        <Grid container spacing={2} sx={{ mb: { xs: 8, md: 12 } }} justifyContent="center">
                            {keyInfo.map((item) => (
                                <Grid item xs={12} sm={6} md={3} key={item.primary} sx={{ display: 'flex' }}>
                                    {/* 호버 시 위로 이동하고 그림자 효과 */}
                                    <Paper elevation={0} sx={{ p: {xs: 2, md: 3}, textAlign: 'center', borderRadius: 3, height: '100%', width: '100%', transition: 'transform 0.3s, box-shadow 0.3s', '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' } }}>
                                        <Box color="primary.main" mb={1.5}>{item.icon}</Box>
                                        <Typography variant={{ xs: 'h6', sm: 'h6' }} fontWeight={600}>{item.primary}</Typography>
                                        <Typography variant="body2" color="text.secondary">{item.secondary}</Typography>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </FadeInWhenVisible>

                    {/* 26-3. 특별한 경험 카드 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, mb: 1, textAlign: 'center' }}>특별한 경험</Typography>
                            <Divider sx={{ width: '80px', margin: '0 auto 48px auto', borderWidth: '2px', borderColor: 'primary.main' }} />
                            <Grid container spacing={4} justifyContent="center">
                                {highlights.map((event) => (
                                    <Grid item xs={12} sm={6} md={3} key={event.title} sx={{ display: 'flex' }}>
                                        {/* 호버 시 배경색 변경 및 그림자 효과 */}
                                        <Paper elevation={0} sx={{ p: 3, textAlign: 'center', borderRadius: 3, height: '100%', width: '100%', bgcolor: 'grey.50', transition: 'box-shadow 0.3s, background-color 0.3s', '&:hover': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)', bgcolor: 'white' } }}>
                                            <Avatar sx={{ bgcolor: 'white', width: { xs: 56, md: 64 }, height: { xs: 56, md: 64 }, mx: 'auto', mb: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                                {event.icon}
                                            </Avatar>
                                            <Typography variant={{ xs: "h6", sm: "h6" }} fontWeight={600}>{event.title}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{event.description}</Typography>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        </Box>
                    </FadeInWhenVisible>

                    {/* 26-4. 포토 갤러리 슬라이더 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mt: { xs: 6, md: 10 }, mb: { xs: 8, md: 12 } }}>
                            <Typography variant="h4" align="center" gutterBottom fontWeight={600} sx={{ mb: 4 }}>포토 갤러리</Typography>
                            <Slider {...gallerySliderSettings}>
                                {galleryImages.map((img, index) => (
                                    <Box key={index} sx={{ p: 1 }}>
                                        {/* 이미지 클릭 시 라이트박스 열기 */}
                                        <Box onClick={() => handleOpenLightbox(index)} sx={{ position: 'relative', height: { xs: 200, md: 250 }, borderRadius: 3, overflow: 'hidden', cursor: 'pointer', '& img': { transition: 'transform 0.4s ease' }, '&:hover img': { transform: 'scale(1.05)' }, '& .overlay': { opacity: 0, transition: 'opacity 0.4s ease' }, '&:hover .overlay': { opacity: 1 } }}>
                                            <Box component="img" src={img} alt={`Pool Gallery ${index + 1}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            {/* 호버 시 줌인 아이콘 오버레이 표시 */}
                                            <Box className="overlay" sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <ZoomInIcon fontSize="large" />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))}
                            </Slider>
                        </Box>
                    </FadeInWhenVisible>
                    
                    {/* 26-5. 고객 후기 (수직 슬라이더) 섹션 */}
                    <FadeInWhenVisible>
                        <Box sx={{ mb: { xs: 8, md: 12 }, p: { xs: 3, md: 8 }, borderRadius: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                            <Typography variant="h4" align="center" gutterBottom sx={{ mb: 5, fontWeight: 600 }}>고객 후기</Typography>
                            {/* 스타일 커스텀된 슬라이더 컨테이너 사용 */}
                            <StyledSliderContainer>
                                <Slider {...testimonialSliderSettings}>
                                    {testimonials.map((item, index) => (
                                        <Box key={index} sx={{ p: 2 }}>
                                            {/* 반투명 배경 및 블러 효과 */}
                                            <Paper elevation={0} sx={{ py: 1.5, px: { xs: 3, md: 4 }, borderRadius: 2, height: '100%', position: 'relative', overflow: 'visible', bgcolor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)' }}>
                                                <FormatQuoteIcon color="primary" sx={{ fontSize: 80, opacity: 0.1, position: 'absolute', top: '-20px', left: '-10px', transform: 'rotate(-15deg)' }} />
                                                <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic', minHeight: '60px' }}>"{item.quote}"</Typography>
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

                    {/* 26-6. 안전 및 이용수칙 섹션 */}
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
                    
                    {/* 26-7. 자주 묻는 질문 (FAQ) 섹션 */}
                    <FadeInWhenVisible>
                        {/* 마우스가 영역을 떠나면 모든 FAQ 닫기 */}
                        <Box sx={{ mb: { xs: 8, md: 12 } }} onMouseLeave={() => setExpandedFaq(null)}>
                             <Typography variant="h4" align="center" gutterBottom sx={{ mb: 4, fontWeight: 600 }}>자주 묻는 질문</Typography>
                             {faqs.map((faq, index) => (
                                 <Accordion
                                     key={index}
                                     elevation={0}
                                     sx={{ bgcolor: 'white', '&:before': { display: 'none' }, mb: 1, borderRadius: 2, '&.Mui-expanded': { boxShadow: '0 8px 16px rgba(0,0,0,0.1)' } }}
                                     // expanded: 현재 열려있는 FAQ state와 인덱스가 일치하는지 확인
                                     expanded={expandedFaq === index}
                                     // onMouseEnter: 마우스가 올라가면 해당 FAQ 열기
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
                    
                    {/* 26-8. CTA (Call To Action) 섹션 */}
                    <FadeInWhenVisible>
                        <Paper elevation={0} sx={{ p: { xs: 4, md: 6 }, borderRadius: 3, color: 'white', textAlign: 'center', background: 'linear-gradient(-45deg, #001f3f, #005792, #0074D9, #39CCCC)', backgroundSize: '400% 400%', animation: 'gradient 15s ease infinite', ...animatedGradient }}>
                            <Typography variant={{ xs: 'h5', md: 'h4' }} fontWeight={600} gutterBottom>최고의 순간을 예약하세요</Typography>
                            <Typography variant="body1" sx={{ mb: 4, opacity: 0.9, maxWidth: '600px', mx: 'auto' }}>Dev Hotel에서의 완벽한 휴식과 경험이 여러분을 기다립니다.</Typography>
                            <Button
                                component={RouterLink} // 라우터 링크로 작동
                                to="/booking" // 예약 페이지로 이동
                                variant="contained"
                                size="large"
                                sx={{ bgcolor: 'white', color: 'primary.main', fontWeight: 'bold', py: 1.5, px: 5, borderRadius: '99px', transition: 'transform 0.2s, box-shadow 0.2s', '&:hover': { bgcolor: 'white', transform: 'translateY(-3px)', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' } }}
                            >
                                지금 예약하기
                            </Button>
                        </Paper>
                    </FadeInWhenVisible>
                    
                    {/* 26-9. 다른 부대시설 보기 버튼 */}
                    <FadeInWhenVisible>
                        <Box sx={{ textAlign: 'center', mt: 8 }}>
                            <Button component={RouterLink} to="/facilities" variant="outlined" size="large" sx={{ '&:hover': { bgcolor: 'primary.main', color: 'white' } }}>
                                다른 부대시설 보기
                            </Button>
                        </Box>
                    </FadeInWhenVisible>
                </Container>
            </Box>

            {/* 27. --- 갤러리 라이트박스 (Modal) --- */}
            <Modal
                open={lightboxOpen} // 열림 상태 바인딩
                onClose={handleCloseLightbox} // 닫기 핸들러
                closeAfterTransition // 닫힐 때 애니메이션
                slots={{ backdrop: Backdrop }} // 배경 클릭 시 닫기
                slotProps={{ backdrop: { timeout: 500 } }}
            >
                 {/* 모달 내용 (이미지, 닫기/이전/다음 버튼) */}
                 <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {/* 이미지 표시 영역 */}
                      <Box sx={{ maxWidth: '90vw', maxHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Box component="img" src={galleryImages[lightboxIndex]} alt={`Gallery Full ${lightboxIndex + 1}`} sx={{ width: 'auto', height: 'auto', objectFit: 'contain', maxHeight: '90vh', maxWidth: '90vw', borderRadius: 2, boxShadow: 24 }} />
                      </Box>
                      {/* 닫기 버튼 */}
                      <Button onClick={handleCloseLightbox} sx={{position: 'absolute', top: {xs: 8, md: 16}, right: {xs: 8, md: 16}, color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 0.5, borderRadius: '50%' }}><CloseIcon /></Button>
                      {/* 이전 이미지 버튼 */}
                      <Button onClick={handlePrevImage} sx={{ position: 'absolute', top: '50%', left: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowBackIosNewIcon /></Button>
                      {/* 다음 이미지 버튼 */}
                      <Button onClick={handleNextImage} sx={{ position: 'absolute', top: '50%', right: {xs: 8, md: 16}, transform: 'translateY(-50%)', color: 'white', background: 'rgba(0,0,0,0.4)', '&:hover': {background: 'rgba(0,0,0,0.7)'}, zIndex: 5, minWidth: 0, p: 1, borderRadius: '50%' }}><ArrowForwardIosIcon /></Button>
                 </Box>
            </Modal>
            
            {/* 28. --- '맨 위로 가기' 플로팅 액션 버튼 (Fab) --- */}
            {/* Fade: showScrollTopButton 상태에 따라 부드럽게 나타남/사라짐 */}
            <Fade in={showScrollTopButton}>
                <Fab
                    color="primary"
                    size="small"
                    onClick={handleScrollToTop} // 클릭 시 맨 위로 스크롤
                    sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 100 }} // 화면 우하단 고정
                >
                    <KeyboardArrowUpIcon />
                </Fab>
            </Fade>
        </Box>
    );
};

// 29. 컴포넌트 내보내기
export default SwimmingPoolPage;