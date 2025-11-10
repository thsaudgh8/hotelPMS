import React, { useState, useEffect } from 'react';
import {
    Box, Container, Typography, Card, CardContent, Divider, List, ListItem, ListItemIcon,
    ListItemText, Link, IconButton, Snackbar, Avatar, Button, Stack, Skeleton,
    createTheme, ThemeProvider, Fab, Tooltip, Chip, Fade
} from '@mui/material';
import KakaoMap from '../../components/map/KakaoMap';
import { motion } from 'framer-motion';

// 아이콘 임포트
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocalConvenienceStoreIcon from '@mui/icons-material/LocalConvenienceStore';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';
import LocalCafeIcon from '@mui/icons-material/LocalCafe';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AttractionsIcon from '@mui/icons-material/Attractions';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import TheatersIcon from '@mui/icons-material/Theaters';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import NearMeIcon from '@mui/icons-material/NearMe';

// --- [수정 가능] 테마(Theme) 설정: 사이트 전체의 디자인을 여기서 제어합니다 ---
// Tip: public/index.html 파일 <head> 안에 아래 폰트 링크를 추가해야 합니다.
// <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" />
const theme = createTheme({
    typography: {
        // ▼ 폰트를 변경하고 싶으면 이 부분을 수정하세요.
        fontFamily: '"Noto Sans KR", sans-serif',
        // ▼ 제목(h3)의 기본 굵기를 수정합니다.
        h3: { fontWeight: 700 },
        // ▼ 소제목(h5)의 기본 굵기를 수정합니다.
        h5: { fontWeight: 700 },
    },
    palette: {
        // ▼ 사이트의 기본 색상(primary)을 수정합니다.
        primary: { main: '#000000ff' }, // 호텔 메인 색상 (보라색 계열)
        // ▼ 사이트의 포인트 색상(secondary)을 수정합니다.
        secondary: { main: '#FFAB00' }, // 포인트 색상 (노란색 계열)
    },
    shape: {
        // ▼ 카드, 버튼 등 모든 컴포넌트의 모서리 둥글기를 조절합니다.
        borderRadius: 5,
    },
});

// --- [수정 가능] 동적 배경 애니메이션 설정 ---
const kenBurnsEffect = {
    '@keyframes kenburns': {
        '0%': { transform: 'scale(1) translate(0, 0)', },
        // ▼ 배경 이미지의 최대 확대 비율을 조절합니다. (1.1 = 110%)
        '50%': { transform: 'scale(1.1) translate(-2%, 2%)', },
        '100%': { transform: 'scale(1) translate(0, 0)', },
    },
    // ▼ 애니메이션의 전체 지속 시간을 조절합니다. (예: '20s' -> 20초)
    animation: 'kenburns 20s ease-in-out infinite',
};

// --- [수정 가능] 데이터: 실제 호텔 정보와 주변 시설 정보를 여기에 입력하세요 ---
const nearbyAmenities = [
    // ▼ 이 객체 하나가 편의시설 목록의 한 줄입니다. 복사해서 추가하거나 삭제할 수 있습니다.
    { icon: <LocalConvenienceStoreIcon color="primary" />, name: '편의점', desc: '도보 1분 거리' },
    { icon: <LocalPharmacyIcon color="primary" />, name: '약국', desc: '도보 3분 거리' },
    { icon: <LocalCafeIcon color="primary" />, name: '카페', desc: '도보 2분 거리' },
    { icon: <AccountBalanceIcon color="primary" />, name: '은행/ATM', desc: '도보 5분 거리' },
];

const nearbyAttractions = [
    // ▼ 이 객체 하나가 볼거리 목록의 한 줄입니다.
    { icon: <StorefrontIcon color="secondary" />, name: '카카오프렌즈 스토어', desc: '도보 5분 거리' },
    { icon: <AttractionsIcon color="secondary" />, name: '일상비일상의틈', desc: '도보 7분 거리' },
    { icon: <MenuBookIcon color="secondary" />, name: '교보문고', desc: '도보 10분 거리' },
    { icon: <TheatersIcon color="secondary" />, name: 'CGV 강남', desc: '도보 8분 거리' },
];

const hotelInfo = {
    // ▼ 호텔 주소를 여기에 입력하세요.
    address: '서울특별시 강남구 테헤란로 123',
    // ▼ 호텔 전화번호를 여기에 입력하세요.
    phone: '02-1234-5678',
    // ▼ 호텔 이메일을 여기에 입력하세요.
    email: 'contact@geminihotel.com',
    // ▼ 지도 앱 연동을 위한 위도(lat)와 경도(lng) 값입니다.
    lat: 37.5045,
    lng: 127.0249,
};

const DirectionsPage = () => {
    // 기능 제어를 위한 상태값이지만, 특별히 수정할 필요는 없습니다.
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [mapLoading, setMapLoading] = useState(true);
    const [showBackToTop, setShowBackToTop] = useState(false);

    useEffect(() => {
        // ▼ 지도 로딩 UI가 보이는 시간을 조절합니다. (1500 = 1.5초)
        const timer = setTimeout(() => setMapLoading(false), 1500);
        
        const handleScroll = () => {
            // ▼ '맨 위로 가기' 버튼이 나타나는 스크롤 위치(px)를 조절합니다.
            setShowBackToTop(window.scrollY > 400);
        };
        window.addEventListener('scroll', handleScroll);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const handleCopyAddress = () => {
        navigator.clipboard.writeText(hotelInfo.address);
        setOpenSnackbar(true);
    };
    
    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cardHoverStyle = {
        // ▼ 호버 효과의 전환 속도를 조절합니다.
        transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
        '&:hover': {
            // ▼ 마우스를 올렸을 때 카드가 위로 떠오르는 높이를 조절합니다.
            transform: 'translateY(-5px)',
            boxShadow: theme.shadows[10], // 테마에 정의된 그림자 중 10번째 레벨을 사용
        },
    };

    const motionProps = {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        // ▼ 스크롤 시 콘텐츠가 나타나는 애니메이션 속도를 조절합니다.
        transition: { duration: 0.7, ease: "easeOut" },
        viewport: { once: true },
    };

    return (
        <ThemeProvider theme={theme}>
            <Box sx={{ bgcolor: '#f7f9fc' }}> {/* ▼ 전체 페이지의 기본 배경색 */}
                {/* Hero Section */}
                <Box sx={{ position: 'relative', height: '50vh', minHeight: '400px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', overflow: 'hidden' }}>
                    {/* ▼ 상단 배경 이미지를 변경하려면 이 URL을 수정하세요. */}
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url(https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=2070&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center', ...kenBurnsEffect }} />
                    {/* ▼ 이미지 위 어두운 오버레이의 색상과 투명도를 조절합니다. (마지막 0.5가 투명도) */}
                    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1 }} />
                    <Container sx={{ zIndex: 2, position: 'relative' }}>
                        {/* ▼ Hero 제목 텍스트 애니메이션 속도 조절 */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                            <Typography variant="h3" component="h1" gutterBottom>오시는 길</Typography>
                        </motion.div>
                        {/* ▼ Hero 부제 텍스트 애니메이션 속도 및 지연시간 조절 */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
                            <Typography variant="h6" paragraph>도심 속 완벽한 휴식처, 저희 호텔에서 여러분을 기다립니다.</Typography>
                        </motion.div>
                    </Container>
                </Box>

                {/* Content Section */}
                <Container maxWidth="lg" sx={{ py: 5 }}>
                    <motion.div {...motionProps}>
                        <Box sx={{ position: 'relative', width: '100%', paddingTop: '56.25%', mb: 5, overflow: 'hidden', borderRadius: theme.shape.borderRadius, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                            {/* paddingTop: '56.25%'는 16:9 비율을 의미합니다. 다른 비율로 변경 가능합니다. */}
                            {/* mb: 5는 지도와 아래 버튼 사이의 간격입니다. 숫자를 조절하세요. */}
                            {mapLoading ? (
                                <Skeleton variant="rectangular" sx={{ position: 'absolute', top: 0, width: '100%', height: '100%' }} />
                            ) : (
                                <KakaoMap />
                            )}
                        </Box>
                    </motion.div>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 5 }}>
                        <Stack direction="row" spacing={2}> {/* spacing={2}는 버튼 사이의 간격입니다. */}
                            <Button variant="contained" startIcon={<NearMeIcon />} href={`https://map.kakao.com/link/to/제미니호텔,${hotelInfo.lat},${hotelInfo.lng}`} target="_blank">
                                카카오맵 길찾기
                            </Button>
                            <Button variant="outlined" href={`https://m.map.naver.com/search2/search.naver?query=${encodeURIComponent('제미니호텔')}`} target="_blank">
                                네이버 지도
                            </Button>
                        </Stack>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '32px' }}> {/* gap: '32px'는 두 정보 카드 사이의 간격입니다. */}
                        {/* Left Info Card */}
                        <Box sx={{ flex: 1, minWidth: '300px' }}> {/* minWidth는 화면이 줄어들 때 카드가 언제 다음 줄로 넘어갈지 결정합니다. */}
                            <motion.div {...motionProps} style={{ height: '100%' }}>
                                <Card sx={{ height: '100%', ...cardHoverStyle }}>
                                    <CardContent sx={{ p: 4 }}> {/* p: 4는 카드 내부의 여백(padding)입니다. */}
                                        <Box sx={{ mb: 3 }}>
                                            <Typography variant="h5" component="h2" gutterBottom>호텔 주소 및 연락처</Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                {hotelInfo.address}
                                                <Tooltip title="주소 복사">
                                                    <IconButton onClick={handleCopyAddress} size="small" sx={{ ml: 0.5 }}><ContentCopyIcon fontSize="inherit" /></IconButton>
                                                </Tooltip>
                                                <Stack direction="row" alignItems="center" spacing={1} mt={1}>
                                                    <PhoneIcon fontSize="small" color="action" />
                                                    <Link href={`tel:${hotelInfo.phone}`} underline="hover">{hotelInfo.phone}</Link>
                                                </Stack>
                                                <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                                                    <EmailIcon fontSize="small" color="action" />
                                                    <Link href={`mailto:${hotelInfo.email}`} underline="hover">{hotelInfo.email}</Link>
                                                </Stack>
                                            </Typography>
                                        </Box>
                                        <Divider sx={{ my: 3 }}><Chip label="주차 및 교통편" size="small" /></Divider> {/* Chip의 label 텍스트를 수정하세요. */}
                                        <Box sx={{ mb: 3 }}>
                                            <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 500 }}>주차 안내</Typography>
                                            <Typography variant="body1" color="text.secondary">
                                                호텔 내 지하 주차장을 이용하실 수 있습니다. (투숙객 무료)<br/>
                                                발렛파킹 서비스도 제공되오니, 필요시 현관의 직원에게 문의해주세요.
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 500 }}>교통편 안내</Typography>
                                            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>지하철 이용 시</Typography>
                                            <Typography variant="body2" color="text.secondary" paragraph>2호선 강남역 1번 출구에서 도보 5분 거리에 위치하고 있습니다.</Typography>
                                            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>버스 이용 시</Typography>
                                            <Typography variant="body2" color="text.secondary" paragraph>간선버스 140, 402, 420번 또는 지선버스 3412, 4312번을 이용하여 '강남역' 정류장에서 하차하세요.</Typography>
                                            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>공항에서 오시는 길</Typography>
                                            <Typography variant="body2" color="text.secondary" paragraph>
                                                인천국제공항: 공항리무진 6009번 탑승 후 '강남역' 정류장에서 하차 (약 70분 소요)<br />
                                                김포국제공항: 공항리무진 6000번 탑승 후 '강남역' 정류장에서 하차 (약 50분 소요)
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </Box>
                        
                        {/* Right Amenities Card */}
                        <Box sx={{ flex: 1, minWidth: '300px' }}>
                            <motion.div {...motionProps} style={{ height: '100%' }}>
                                <Card sx={{ height: '100%', ...cardHoverStyle }}>
                                    <CardContent sx={{ p: 4 }}>
                                        <Box mb={3}>
                                            <Typography variant="h5" component="h2" gutterBottom>주변 편의시설</Typography>
                                            <List>
                                                {nearbyAmenities.map((item, index) => (
                                                    <React.Fragment key={item.name}>
                                                        <ListItem disablePadding>
                                                            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                                                            <ListItemText primary={item.name} secondary={item.desc} />
                                                        </ListItem>
                                                        {index < nearbyAmenities.length - 1 && <Divider component="li" sx={{ my: 1 }} />}
                                                    </React.Fragment>
                                                ))}
                                            </List>
                                        </Box>
                                        <Divider sx={{ my: 3 }} />
                                        <Box>
                                            <Typography variant="h5" component="h2" gutterBottom>주변 볼거리</Typography>
                                            <List>
                                                {nearbyAttractions.map((item, index) => (
                                                    <React.Fragment key={item.name}>
                                                        <ListItem disablePadding>
                                                            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                                                            <ListItemText primary={item.name} secondary={item.desc} />
                                                        </ListItem>
                                                        {index < nearbyAttractions.length - 1 && <Divider component="li" sx={{ my: 1 }} />}
                                                    </React.Fragment>
                                                ))}
                                            </List>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </Box>
                    </Box>
                </Container>
                
                <Fade in={showBackToTop}>
                    <Tooltip title="맨 위로 이동">
                        <Fab color="secondary" size="medium" onClick={handleScrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32 }}>
                            {/* ▼ 버튼의 위치를 조절합니다. */}
                            <KeyboardArrowUpIcon />
                        </Fab>
                    </Tooltip>
                </Fade>
                
                <Snackbar 
                    open={openSnackbar} 
                    autoHideDuration={2000} // ▼ 알림 메시지가 떠 있는 시간 (2000 = 2초)
                    onClose={() => setOpenSnackbar(false)} 
                    message="주소가 클립보드에 복사되었습니다." // ▼ 복사 완료 시 나타나는 메시지
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                />
            </Box>
        </ThemeProvider>
    );
};

export default DirectionsPage;