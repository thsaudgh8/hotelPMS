import React, { useState, useRef, useEffect } from 'react';
import { Box, Container, Typography, Accordion, AccordionSummary, AccordionDetails, Divider, Paper, TextField, InputAdornment, Chip, CircularProgress, Fab, Zoom, Fade, Skeleton, IconButton, Tooltip, Button } from '@mui/material';
import { useInView } from 'react-intersection-observer';
import { keyframes } from '@mui/system';

// 아이콘 Import
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import KingBedOutlinedIcon from '@mui/icons-material/KingBedOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SearchIcon from '@mui/icons-material/Search';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ClearIcon from '@mui/icons-material/Clear';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import CallIcon from '@mui/icons-material/Call';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';


// 스크롤 애니메이션을 위한 재사용 컴포넌트
const FadeInWhenVisible = ({ children, delay = 0 }) => {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    return (
        <Box
            ref={ref}
            sx={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`,
            }}
        >
            {children}
        </Box>
    );
};

// 헤더 배경 애니메이션 키프레임 정의
const animatedGradient = keyframes`
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
`;

// FAQ 데이터
const faqCategories = [
    { category: '예약', icon: <BookmarkBorderIcon sx={{ mr: 1.5, color: 'primary.main' }} />, questions: [
        { id: 'q1', q: '체크인 및 체크아웃 시간은 언젠가요?', a: '체크인은 오후 3시부터이며, 체크아웃은 오전 11시까지입니다.' },
        { id: 'q2', q: '얼리 체크인 또는 레이트 체크아웃이 가능한가요?', a: '객실 상황에 따라 가능 여부가 달라지며, 추가 요금이 발생할 수 있습니다. 방문 전 프런트 데스크로 문의해 주시기 바랍니다.' },
        { id: 'q3', q: '예약 취소 및 변경 규정은 어떻게 되나요?', a: '체크인 24시간 전까지는 위약금 없이 취소 및 변경이 가능합니다. 이후에는 1박 요금의 위약금이 부과됩니다. (단, 프로모션 상품에 따라 규정이 다를 수 있습니다.)' },
        { id: 'q4', q: '체크인 시 무엇이 필요한가요?', a: '예약자 확인을 위한 신분증과 예약 시 사용하신 신용카드를 지참해 주시기 바랍니다.' },
    ]},
    { category: '객실', icon: <KingBedOutlinedIcon sx={{ mr: 1.5, color: 'primary.main' }} />, questions: [
        { id: 'q5', q: '객실 내에서 인터넷(Wi-Fi) 사용이 가능한가요?', a: '네, 모든 객실과 호텔 공용 공간에서 무료로 초고속 Wi-Fi를 이용하실 수 있습니다.' },
        { id: 'q6', q: '객실에 기본적으로 제공되는 편의용품(어메니티)은 무엇인가요?', a: '샴푸, 컨디셔너, 바디워시, 칫솔, 치약, 수건, 헤어드라이어 등이 기본적으로 제공됩니다.' },
        { id: 'q7', q: '룸서비스는 몇 시까지 이용할 수 있나요?', a: '룸서비스는 24시간 이용 가능하며, 객실 내 메뉴판을 참고해 주시기 바랍니다.' },
        { id: 'q8', q: '흡연이 가능한 객실이 있나요?', a: '저희 호텔은 전 객실 금연입니다. 흡연은 지정된 외부 흡연 구역을 이용해 주시기 바랍니다.' },
    ]},
    { category: '부대시설 및 서비스', icon: <RestaurantOutlinedIcon sx={{ mr: 1.5, color: 'primary.main' }} />, questions: [
        { id: 'q9', q: '주차는 어떻게 하나요?', a: '투숙객은 호텔 지하 주차장을 무료로 이용하실 수 있습니다. 체크인 시 차량 번호를 등록해 주세요.' },
        { id: 'q10', q: '피트니스 센터와 수영장 운영 시간은 어떻게 되나요?', a: '피트니스 센터는 24시간, 수영장은 오전 6시부터 오후 10시까지 운영됩니다. (정기 점검일 제외)' },
        { id: 'q11', q: '조식은 어디서, 몇 시에 이용할 수 있나요?', a: '조식은 2층 "더 키친" 레스토랑에서 오전 7시부터 10시까지 뷔페식으로 제공됩니다.' },
        { id: 'q12', q: '짐 보관 서비스가 가능한가요?', a: '네, 체크인 전이나 체크아웃 후에 짐을 맡기실 수 있습니다. 1층 컨시어지 데스크에 문의해 주세요.' },
    ]},
    { category: '기타', icon: <HelpOutlineIcon sx={{ mr: 1.5, color: 'primary.main' }} />, questions: [
        { id: 'q13', q: '반려동물과 함께 투숙할 수 있나요?', a: '죄송하지만, 저희 호텔은 안내견을 제외한 반려동물의 출입을 제한하고 있습니다. 고객님의 양해 부탁드립니다.' },
        { id: 'q14', q: '호텔 주변에 가볼 만한 곳이 있나요?', a: '호텔은 시내 중심에 위치하여 주요 관광지 및 쇼핑센터와의 접근성이 매우 좋습니다. 1층 컨시어지에서 주변 관광 안내 지도를 받으실 수 있습니다.' },
        { id: 'q15', q: '유모차나 휠체어 대여가 가능한가요?', a: '네, 가능합니다. 수량이 한정되어 있으므로 사전 예약을 권장합니다. 예약과 또는 프런트 데스크로 문의 바랍니다.' },
    ]}
];

// 가장 많이 찾는 질문 데이터
const topQuestions = [
    { id: 'q1', q: '체크인/체크아웃 시간' }, { id: 'q3', q: '예약 취소 규정' }, { id: 'q5', q: 'Wi-Fi 이용' },
    { id: 'q9', q: '주차 안내' }, { id: 'q11', q: '조식 이용 안내' },
];

const FaqPage = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [expanded, setExpanded] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [hoveredChip, setHoveredChip] = useState(null);
    const [showScrollTopButton, setShowScrollTopButton] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    const accordionRefs = useRef({});
    const typingTimeoutRef = useRef(null);
    
    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const handleScroll = () => setShowScrollTopButton(window.pageYOffset > 400);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleChange = (panelId) => (event, isExpanded) => {
        setExpanded(currentExpanded => isExpanded ? [...currentExpanded, panelId] : currentExpanded.filter(id => id !== panelId));
    };

    const handleTopQuestionClick = (panelId) => {
        if (!expanded.includes(panelId)) setExpanded([...expanded, panelId]);
        setTimeout(() => {
            accordionRefs.current[panelId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    };
    
    const handleSearchChange = (event) => {
        const value = event.target.value;
        setSearchTerm(value);
        setIsTyping(true);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 500);
    };
    
    const handleScrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    const handleCopyToClipboard = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const highlightText = (text, highlight) => {
        if (!highlight.trim()) {
            return text;
        }
        const regex = new RegExp(`(${highlight})`, 'gi');
        const parts = text.split(regex);
        return (
            <span>
                {parts.map((part, index) =>
                    regex.test(part) ? (
                        <Box component="mark" key={index} sx={{ bgcolor: 'secondary.main', color: 'primary.main' }}>{part}</Box>
                    ) : (
                        part
                    )
                )}
            </span>
        );
    };

    const filteredCategories = faqCategories.map(category => ({
        ...category,
        questions: category.questions.filter(
            q => q.q.toLowerCase().includes(searchTerm.toLowerCase()) || q.a.toLowerCase().includes(searchTerm.toLowerCase())
        )
    })).filter(category => category.questions.length > 0);

    const totalResults = filteredCategories.reduce((acc, cat) => acc + cat.questions.length, 0);

    if (isLoading) {
        return (
            <Box sx={{ bgcolor: 'grey.50', py: { xs: 6, md: 10 } }}>
                <Container maxWidth="lg">
                    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 3, mb: { xs: 6, md: 8 } }} />
                    <Skeleton variant="rectangular" height={60} sx={{ maxWidth: 700, mx: 'auto', borderRadius: 50, mb: { xs: 6, md: 8 } }} />
                    {[...Array(2)].map((_, i) => (
                        <Box key={i} sx={{ mb: 6 }}><Skeleton variant="text" width={200} height={40} sx={{ mb: 3 }} />
                            {[...Array(3)].map((_, j) => (<Skeleton key={j} variant="rectangular" height={60} sx={{ borderRadius: 2, mb: 1 }} />))}
                        </Box>
                    ))}
                </Container>
            </Box>
        );
    }
    
    return (
        <Box sx={{ bgcolor: 'grey.50', py: { xs: 6, md: 10 } }}>
            <Container maxWidth="lg">
                <FadeInWhenVisible>
                    <Paper elevation={0} sx={{ textAlign: 'center', py: { xs: 4, md: 6 }, mb: { xs: 4, md: 6 }, borderRadius: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #dbe7f2 100%)', backgroundSize: '200% 200%', animation: `${animatedGradient} 15s ease infinite` }}>
                        <Typography variant="h2" component="h1" fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>자주 묻는 질문</Typography>
                        <Typography variant="h6" color="text.secondary">Dev Hotel에 대해 궁금한 점을 빠르게 해결해 보세요.</Typography>
                    </Paper>
                </FadeInWhenVisible>

                <FadeInWhenVisible delay={0.1}>
                    <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center', position: 'relative' }}>
                        <TextField fullWidth variant="outlined" placeholder="궁금한 점을 검색해 보세요 (예: 체크인, 주차)" value={searchTerm} onChange={handleSearchChange}
                            InputProps={{
                                startAdornment: (<InputAdornment position="start">{isTyping ? <CircularProgress size={20} /> : <SearchIcon />}</InputAdornment>),
                                endAdornment: (<InputAdornment position="end"><Fade in={searchTerm.length > 0}><IconButton onClick={() => setSearchTerm('')} size="small"><ClearIcon /></IconButton></Fade></InputAdornment>),
                                sx: { borderRadius: 50, bgcolor: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }
                            }}
                            sx={{ maxWidth: '700px' }}
                        />
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mb: { xs: 6, md: 8 }, height: '20px' }}>
                        {searchTerm && `총 ${totalResults}개의 질문을 찾았습니다.`}
                    </Typography>
                </FadeInWhenVisible>
                
                <FadeInWhenVisible delay={0.2}>
                    <Box sx={{ mb: { xs: 6, md: 8 }}}>
                         <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}><StarBorderIcon sx={{ mr: 1.5, color: 'secondary.main' }}/><Typography variant="h5" fontWeight={600}>가장 많이 찾는 질문 Top 5</Typography></Box>
                        <Paper elevation={0} sx={{ p: 2, borderRadius: 2, bgcolor: 'white' }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {topQuestions.map(q => (<Chip key={q.id} label={q.q} onClick={() => handleTopQuestionClick(q.id)} onMouseEnter={() => setHoveredChip(q.id)} onMouseLeave={() => setHoveredChip(null)} icon={hoveredChip === q.id ? <ArrowForwardIcon /> : undefined} clickable sx={{ fontWeight: 500, transition: 'all 0.3s ease', bgcolor: 'background.paper', border: '1px solid #e0e0e0', p: 1, '&:hover': { bgcolor: 'primary.main', color: 'white', transform: 'translateY(-3px) scale(1.03)', boxShadow: '0 8px 15px rgba(0,0,0,0.1)', '& .MuiChip-icon': { color: 'white' }} }}/>))}
                            </Box>
                        </Paper>
                    </Box>
                </FadeInWhenVisible>

                {filteredCategories.map((category, index) => (
                    <FadeInWhenVisible key={category.category} delay={index * 0.1}>
                        <Paper elevation={0} sx={{ mb: 6, p: { xs: 2, md: 3 }, borderRadius: 3, bgcolor: index % 2 === 0 ? 'white' : 'transparent', border: index % 2 === 0 ? '1px solid #e0e0e0' : 'none' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>{category.icon}<Typography variant="h4" fontWeight={600}>{category.category}</Typography></Box>
                            <Divider sx={{ mb: 3 }} />
                            {category.questions.map((question) => (
                                <Box ref={el => accordionRefs.current[question.id] = el} key={question.id}>
                                    <Accordion expanded={expanded.includes(question.id)} onChange={handleChange(question.id)} elevation={0} sx={{ mb: 1, '&:before': { display: 'none' }, borderRadius: 2, transition: 'box-shadow 0.3s', '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }, '&.Mui-expanded': { boxShadow: '0 8px 30px rgba(0,0,0,0.1)', my: 2 } }}>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`${question.id}-content`} id={`${question.id}-header`} sx={{ backgroundColor: expanded.includes(question.id) ? 'primary.main' : 'transparent', color: expanded.includes(question.id) ? 'white' : 'text.primary', borderRadius: 1, transition: 'all 0.3s ease', '& .MuiSvgIcon-root': { color: expanded.includes(question.id) ? 'white' : 'text.secondary' }, '& .MuiAccordionSummary-expandIconWrapper': { transition: 'transform 0.3s ease' }, '&.Mui-expanded .MuiAccordionSummary-expandIconWrapper': { transform: 'rotate(180deg)' } }}>
                                            <Typography fontWeight={600}>{highlightText(question.q, searchTerm)}</Typography>
                                        </AccordionSummary>
                                        <AccordionDetails sx={{ bgcolor: 'grey.50', borderBottomLeftRadius: 8, borderBottomRightRadius: 8, padding: '16px 24px', position: 'relative' }}>
                                            <Tooltip title={copiedId === question.id ? "복사 완료!" : "답변 복사하기"}>
                                                <IconButton onClick={() => handleCopyToClipboard(question.a, question.id)} size="small" sx={{ position: 'absolute', top: 8, right: 8 }}>
                                                    {copiedId === question.id ? <CheckIcon fontSize="small" color="success" /> : <ContentCopyIcon fontSize="small" />}
                                                </IconButton>
                                            </Tooltip>
                                            <Typography color="text.secondary">{highlightText(question.a, searchTerm)}</Typography>
                                        </AccordionDetails>
                                    </Accordion>
                                </Box>
                            ))}
                        </Paper>
                    </FadeInWhenVisible>
                ))}
                 {filteredCategories.length === 0 && searchTerm && (
                    <FadeInWhenVisible>
                        <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
                            <SearchOffIcon sx={{ fontSize: 60, mb: 2, color: 'grey.400' }} /><Typography variant="h6">"{searchTerm}"에 대한 검색 결과가 없습니다.</Typography>
                            <Button variant="text" onClick={() => setSearchTerm('')} sx={{ mt: 1 }}>검색어 초기화</Button>
                        </Box>
                    </FadeInWhenVisible>
                )}
                 
                 <FadeInWhenVisible delay={0.3}>
                    <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, textAlign: 'center', background: 'linear-gradient(135deg, #2C3E50 0%, #465a70 100%)', color: 'white', mt: 8 }}>
                        <Typography variant="h4" fontWeight={600} gutterBottom>찾으시는 답변이 없으신가요?</Typography>
                        <Typography variant="body1" sx={{ mb: 3, opacity: 0.8, maxWidth: '500px', mx: 'auto' }}>
                            언제든지 문의해 주시면 저희 전문가 팀이 신속하고 친절하게 답변해 드리겠습니다.
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                            <Button component="a" href="tel:02-1234-5678" variant="contained" size="large" startIcon={<CallIcon />} sx={{ bgcolor: 'secondary.main', color: 'primary.main', '&:hover': { bgcolor: '#c8a030' }}}>전화 문의</Button>
                            <Button component="a" href="mailto:support@devhotel.com" variant="outlined" size="large" startIcon={<EmailOutlinedIcon />} sx={{ color: 'white', borderColor: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }}}>이메일 문의</Button>
                        </Box>
                    </Paper>
                </FadeInWhenVisible>

            </Container>

            <Zoom in={showScrollTopButton}>
                <Fab color="primary" size="small" onClick={handleScrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1100 }}>
                    <KeyboardArrowUpIcon />
                </Fab>
            </Zoom>
        </Box>
    );
};

export default FaqPage;