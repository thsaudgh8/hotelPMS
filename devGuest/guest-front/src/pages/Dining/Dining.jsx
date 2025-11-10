import React, { forwardRef, useState } from 'react';
import {
    // 1. MUI(Material-UI) 컴포넌트들
    Typography, Container, Box, Grid, Paper, Button, Chip, Divider, Fade,
    Dialog, DialogTitle, DialogContent, IconButton, List, ListItem, ListItemText,
    ListItemAvatar, Avatar, Fab, useScrollTrigger
} from '@mui/material';
import { useTheme } from '@mui/material/styles'; // MUI 테마에 접근하기 위한 훅
import { Link as RouterLink } from 'react-router-dom'; // react-router-dom의 Link 컴포넌트

// 2. MUI 아이콘들
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import MenuBookIcon from '@mui/icons-material/MenuBook';

// 3. react-router-dom Link와 MUI 컴포넌트(예: Button)를 연동하기 위한 래퍼(wrapper)
// forwardRef: 부모 컴포넌트에서 자식 컴포넌트의 DOM 노드에 접근할 수 있게 해줌
// MUI 내부에서 <Button component={LinkBehavior} /> 처럼 사용될 때 필요합니다.
const LinkBehavior = forwardRef((props, ref) => {
    const { href, ...other } = props;
    // RouterLink에 ref와 to={href}, 그리고 나머지 props를 전달합니다.
    return <RouterLink ref={ref} to={href} {...other} />;
});

// 4. 다이닝 옵션에 대한 정적 데이터 (실제로는 API로 받아올 수 있습니다)
const diningOptions = [
    {
        name: "La Ciel", // 레스토랑 이름
        category: "파인 다이닝", // 카테고리
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop", // 이미지 URL
        description: "호텔 최상층에 위치한 La Ciel은 숨 막히는 도시 전경과 함께 비할 데 없는 미식 경험을 선사합니다. 미슐랭 스타 셰프가 엄선한 제철 현지 재료로 만든 혁신적인 현대 유럽 요리의 절묘한 테이스팅 메뉴를 선보입니다.", // 설명
        details: { // 상세 정보 (Chip으로 표시됨)
            cuisine: "Modern European",
            location: "32nd Floor",
            hours: "18:00 - 22:00"
        },
        menu: [ // 메뉴 모달에서 사용할 메뉴 항목들
            { name: "셰프의 테이스팅 코스", price: "250,000원", desc: "계절의 정수를 담은 8코스 요리", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38", isSignature: true },
            { name: "랍스터 비스크 수프", price: "45,000원", desc: "부드럽고 진한 바닷가재 수프", image: "/images/랍스터 비스크 수프.jpg", isSignature: false },
            { name: "트러플 와규 스테이크", price: "180,000원", desc: "최상급 와규와 블랙 트러플의 조화", image: "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85", isSignature: true },
        ]
    },
    {
        name: "The Garden Table",
        category: "캐주얼 다이닝",
        image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1974&auto=format&fit=crop",
        description: "The Garden Table에서 지중해의 활기찬 맛을 경험해보세요. 햇살 가득한 요리와 고요한 정원 배경이 어우러져 있습니다. 지속 가능한 방식으로 잡은 신선한 해산물, 장인의 파스타, 활기찬 농산물을 모두 정통 지역 기술로 준비합니다.",
        details: { cuisine: "Mediterranean", location: "1st Floor, Garden View", hours: "12:00 - 21:00" },
        menu: [
            { name: "지중해식 해산물 플래터", price: "85,000원", desc: "신선한 제철 해산물 모듬", image: "/images/지중해식 해산물 플래터.jpg", isSignature: true },
            { name: "봉골레 파스타", price: "32,000원", desc: "신선한 조개와 화이트 와인 소스", image: "/images/봉골레 파스타.jpg", isSignature: false },
            { name: "그릭 샐러드", price: "25,000원", desc: "신선한 채소와 페타 치즈", image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?q=80&w=870&auto=format&fit=crop", isSignature: false },
        ]
    },
    // ... (Oasis Lounge 데이터, 위와 구조 동일) ...
    {
        name: "Oasis Lounge",
        category: "바 & 라운지",
        image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop",
        description: "Oasis Lounge에서 세련된 우아함의 세계로 들어서세요. 현대적인 아시아 퓨전 요리의 오아시스입니다. 저희 요리 장인들은 전통적인 기술과 혁신적인 프레젠테이션을 능숙하게 혼합하여 다양한 맛의 교향곡을 제공합니다.",
        details: { cuisine: "Asian Fusion & Cocktails", location: "Lobby", hours: "17:00 - 01:00" },
        menu: [
            { name: "시그니처 칵테일 '오아시스'", price: "25,000원", desc: "열대 과일과 허브의 이국적인 조화", image: "/images/시그니처 칵테일 '오아시스.jpg", isSignature: true },
            { name: "미니 와규 버거 슬라이더", price: "38,000원", desc: "한입에 즐기는 와규의 풍미", image: "/images/미니 와규 버거 슬라이더.jpg", isSignature: false },
            { name: "스시 & 사시미 플래터", price: "75,000원", desc: "신선한 제철 생선 모듬", image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=870&auto=format&fit=crop", isSignature: true },
        ]
    }
];

/**
 * 5. 개별 다이닝 섹션(레스토랑)을 렌더링하는 컴포넌트
 * @param {object} option - 레스토랑 데이터 (diningOptions의 요소)
 * @param {number} index - 맵핑 인덱스 (애니메이션 딜레이, 레이아웃 교차에 사용)
 * @param {function} onMenuClick - '메뉴 보기' 버튼 클릭 시 호출될 함수
 */
const DiningSection = ({ option, index, onMenuClick }) => {
    const theme = useTheme(); // 테마 접근
    // 짝수/홀수 인덱스에 따라 이미지/텍스트 위치를 교차(row / row-reverse)
    const isImageLeft = index % 2 === 0;

    return (
        // 6. Fade 애니메이션: 컴포넌트가 부드럽게 나타나는 효과
        // index를 이용해 transitionDelay를 줘서 각 섹션이 순차적으로 나타나게 함
        <Fade in={true} timeout={1000} style={{ transitionDelay: `${index * 200}ms` }}>
            {/* 7. Paper: 입체감을 주는 카드 형태의 컴포넌트 */}
            <Paper
                elevation={6} // 그림자 레벨
                sx={{
                    p: 4, mb: 8, borderRadius: 4, overflow: 'hidden', // 기본 스타일
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease', // 호버 애니메이션
                    // '&:hover': 마우스를 올렸을 때
                    '&:hover': {
                        transform: 'translateY(-5px)', // 살짝 위로 이동
                        boxShadow: '0 20px 40px -15px rgba(0,0,0,0.2)', // 그림자 강조
                    },
                }}
            >
                {/* 8. Grid: 반응형 레이아웃 시스템 */}
                <Grid container spacing={4} direction={isImageLeft ? 'row' : 'row-reverse'}>
                    {/* 이미지 영역 */}
                    <Grid item xs={12} md={6}>
                        <Box sx={{ height: '100%', minHeight: 300, borderRadius: 3, overflow: 'hidden' }}>
                            <Box
                                component="img" // <img> 태그로 렌더링
                                src={option.image}
                                alt={option.name}
                                sx={{
                                    width: '100%', height: '100%', objectFit: 'cover', // 부모 Box를 꽉 채움
                                    transition: 'transform 0.5s ease',
                                    '&:hover': { transform: 'scale(1.05)' } // 이미지 호버 시 확대 효과
                                }}
                            />
                        </Box>
                    </Grid>
                    {/* 텍스트 컨텐츠 영역 */}
                    <Grid item xs={12} md={6} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <Typography variant="h4" component="h2" fontWeight="bold" fontFamily="'Playfair Display', serif">
                            {option.name}
                        </Typography>
                        <Typography variant="subtitle1" color="secondary.main" gutterBottom>
                            {option.category}
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ my: 2 }}>
                            {option.description}
                        </Typography>
                        {/* 9. Chip: 요약 정보를 태그처럼 보여주는 컴포넌트 */}
                        <Box sx={{ my: 2 }}>
                            <Chip icon={<RestaurantMenuIcon />} label={option.details.cuisine} sx={{ mr: 1, mb: 1 }} />
                            <Chip icon={<LocationOnIcon />} label={option.details.location} sx={{ mr: 1, mb: 1 }} />
                            <Chip icon={<AccessTimeIcon />} label={option.details.hours} sx={{ mb: 1 }} />
                        </Box>
                        <Box sx={{ mt: 'auto', pt: 2 }}> {/* mt: 'auto'로 버튼을 항상 하단에 위치시킴 */}
                            {/* [수정] 버튼에 호버 효과 추가 */}
                            <Button
                                variant="contained"
                                startIcon={<MenuBookIcon />}
                                onClick={() => onMenuClick(option)} // 10. 클릭 시 부모의 onMenuClick 함수 호출
                                sx={{
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                    '&:hover': {
                                        transform: 'scale(1.05)',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                                    }
                                }}
                            >
                                메뉴 보기
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Fade>
    );
};

/**
 * 11. 메뉴를 보여주는 모달(팝업창) 컴포넌트
 * @param {boolean} open - 모달이 열렸는지 여부
 * @param {function} onClose - 모달을 닫을 때 호출될 함수
 * @param {object} restaurant - 표시할 레스토랑 데이터
 */
const MenuModal = ({ open, onClose, restaurant }) => {
    // 12. restaurant 데이터가 없으면 아무것도 렌더링하지 않음 (오류 방지)
    if (!restaurant) return null;

    return (
        // 13. Dialog: 모달(팝업)을 생성하는 컴포넌트
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            {/* [수정] 모달 타이틀에 레스토랑 이미지 배경 추가 */}
            <DialogTitle sx={{
                fontWeight: 'bold', fontFamily: "'Playfair Display', serif",
                color: 'white',
                py: 3,
                // 그라데이션 오버레이 + 배경 이미지
                backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${restaurant.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}>
                {restaurant.name} - Menu
                <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8, color: 'white' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            {/* 14. DialogContent: 모달의 본문 영역. 'dividers'로 상하 구분선 추가 */}
            <DialogContent dividers>
                <List>
                    {/* 15. 레스토랑의 메뉴 배열을 순회하며 ListItem을 생성 */}
                    {restaurant.menu.map((item, index) => (
                        <Fade in={open} timeout={500} style={{ transitionDelay: `${index * 100}ms` }} key={item.name}>
                            {/* [수정] 메뉴 아이템에 호버 효과 추가 */}
                            <ListItem sx={{
                                py: 2,
                                transition: 'background-color 0.2s ease',
                                '&:hover': {
                                    backgroundColor: 'action.hover', // 호버 시 배경색 변경
                                    cursor: 'pointer'
                                }
                            }} divider> {/* 'divider'로 항목 간 구분선 추가 */}
                                <ListItemAvatar>
                                    <Avatar variant="rounded" src={item.image} sx={{ width: 80, height: 80, mr: 2, bgcolor: 'grey.200' }}>
                                        {/* 이미지가 없을 경우 기본 아이콘 */}
                                        <RestaurantMenuIcon /> 
                                    </Avatar>
                                </ListItemAvatar>

                                <ListItemText
                                    primary={
                                        // 16. 메뉴 이름과 시그니처 칩을 가로로 배치
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                            <Typography variant="h6" fontWeight="bold">{item.name}</Typography>
                                            {/* 17. item.isSignature가 true일 때만 'Signature' 칩을 렌더링 (조건부 렌더링) */}
                                            {item.isSignature && <Chip label="Signature" color="secondary" size="small" sx={{ ml: 1.5, color: 'white', fontWeight: 'bold' }} />}
                                        </Box>
                                    }
                                    secondary={item.desc} // 메뉴 설명
                                />

                                <Typography variant="h6" fontWeight="bold" sx={{ ml: 2, color: 'primary.main', textAlign: 'right' }}>
                                    {item.price} {/* 메뉴 가격 */}
                                </Typography>
                            </ListItem>
                        </Fade>
                    ))}
                </List>
            </DialogContent>
        </Dialog>
    );
};

/**
 * 18. '맨 위로 가기' 버튼 컴포넌트
 */
const BackToTop = () => {
    // 19. useScrollTrigger: 스크롤 이벤트를 감지하는 훅
    const trigger = useScrollTrigger({
        disableHysteresis: true, // 스크롤 방향 바뀔 때 지연 없음
        threshold: 100, // 100px 스크롤해야 trigger가 true가 됨
    });

    // 클릭 시 페이지 최상단으로 부드럽게 스크롤
    const handleClick = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth', // 부드러운 스크롤 효과
        });
    };

    return (
        // 20. Fade: trigger 값(true/false)에 따라 버튼을 서서히 나타나거나 사라지게 함
        <Fade in={trigger}>
            <Box
                onClick={handleClick}
                role="presentation"
                sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 100 }}
            >
                {/* 21. Fab (Floating Action Button): 떠있는 원형 버튼 */}
                <Fab color="secondary" size="small" aria-label="scroll back to top">
                    <KeyboardArrowUpIcon />
                </Fab>
            </Box>
        </Fade>
    );
};

/**
 * 22. Dining 페이지의 메인 컴포넌트
 */
const Dining = () => {
    // 23. React State 훅 사용
    // menuModalOpen: 메뉴 모달의 열림/닫힘 상태 (boolean)
    const [menuModalOpen, setMenuModalOpen] = useState(false);
    // selectedRestaurant: 사용자가 '메뉴 보기'를 클릭한 레스토랑의 데이터 (object)
    const [selectedRestaurant, setSelectedRestaurant] = useState(null);

    // 24. '메뉴 보기' 버튼 클릭 시 실행될 핸들러
    const handleOpenMenu = (restaurant) => {
        setSelectedRestaurant(restaurant); // 클릭된 레스토랑 정보 저장
        setMenuModalOpen(true); // 모달 열기
    };

    // 25. 모달 닫기 버튼 클릭 시 실행될 핸들러
    const handleCloseMenu = () => {
        setMenuModalOpen(false); // 모달 닫기
    };

    return (
        <Box sx={{ bgcolor: 'grey.100', py: 8 }}>
            <Container maxWidth="lg">
                {/* 페이지 타이틀 */}
                <Typography variant="h3" component="h1" gutterBottom align="center" fontWeight="bold" fontFamily="'Playfair Display', serif">
                    A Culinary Journey
                </Typography>
                <Typography variant="h6" align="center" color="text.secondary" paragraph sx={{ mb: 4 }}>
                    Dev hotel는 미식의 즐거움을 선사하는 다양한 다이닝 옵션을 제공합니다.
                </Typography>
                {/* 26. Divider(구분선)와 Chip을 조합한 소제목 */}
                <Divider sx={{ mb: 8, mx: 'auto', width: '150px' }}>
                    <Chip label="OUR RESTAURANTS" />
                </Divider>

                {/* 27. diningOptions 배열을 순회(map)하며 DiningSection 컴포넌트를 렌더링 */}
                {diningOptions.map((option, index) => (
                    <DiningSection
                        key={option.name} // 28. key: React가 배열을 효율적으로 관리하기 위한 고유 식별자
                        option={option}
                        index={index}
                        onMenuClick={handleOpenMenu} // 29. 자식(DiningSection)에게 핸들러 함수 전달
                    />
                ))}

                {/* 30. 메뉴 모달 컴포넌트 렌더링 */}
                <MenuModal
                    open={menuModalOpen} // 31. State를 prop으로 전달
                    onClose={handleCloseMenu} // 핸들러 함수를 prop으로 전달
                    restaurant={selectedRestaurant} // State를 prop으로 전달
                />
            </Container>
            {/* '맨 위로 가기' 버튼 렌더링 */}
            <BackToTop />
        </Box>
    );
};

// 32. Dining 컴포넌트를 기본(default)으로 내보내기
export default Dining;