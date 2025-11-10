import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardActions, Avatar, Typography, Rating, IconButton, Menu, MenuItem, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button, Collapse, CircularProgress, Box, TextField, Tooltip, Chip, FormControl, RadioGroup, FormControlLabel, Radio, FormLabel } from '@mui/material';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'; // '도움이 돼요' 아이콘
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'; // 채워진 '도움이 돼요' 아이콘
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'; // 관리자 아이콘
import AccountCircleIcon from '@mui/icons-material/AccountCircle'; // 작성자 아이콘
import { motion } from 'framer-motion';
import reviewService from '../../services/reviewService';
import CommentSection from './CommentSection';
import Timestamp from './Timestamp';
import { useSnackbar } from '../../contexts/SnackbarContext';

// 사용자 이름으로 고유 색상 생성
const stringToColor = (s) => { let h = 0; for (let i = 0; i < s.length; i++)h = s.charCodeAt(i) + ((h << 5) - h); let c = '#'; for (let i = 0; i < 3; i++)c += ('00' + ((h >> (i * 8)) & 0xFF).toString(16)).slice(-2); return c; };

const ReviewCard = ({ review, currentUser, token, onAction }) => {
    const { setSnackbar } = useSnackbar();

    // 리뷰 데이터가 없으면 렌더링하지 않음
    if (!review) return null;

    // --- State 관리 ---
    const [currentReview, setCurrentReview] = useState(review);
    const [liked, setLiked] = useState(review.likedByCurrentUser || false);
    const [helpfuled, setHelpfuled] = useState(review.helpfuledByCurrentUser || false); // '도움이 돼요' 상태
    const [isLiking, setIsLiking] = useState(false);
    const [isHelpfuling, setIsHelpfuling] = useState(false); // '도움이 돼요' API 호출 중 상태
    const [showComments, setShowComments] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState(review.content || '');
    const [editedRating, setEditedRating] = useState(review.rating || 0);
    const [isExpanded, setIsExpanded] = useState(false);
    
    // 신고 다이얼로그 관련 State
    const [openReportDialog, setOpenReportDialog] = useState(false);
    const [reportReason, setReportReason] = useState('욕설/비방');
    const [customReportReason, setCustomReportReason] = useState('');

    // --- 사용자 권한 확인 ---
    // user 객체에 roles 배열이 있다고 가정. 실제 프로젝트에서는 AuthContext 등에서 가져와야 함.
    const isAdmin = currentUser?.roles?.includes('ROLE_ADMIN'); 
    const isOwner = currentUser && currentUser.username === review.username;
    // 백엔드에서 user 객체에 isAdmin 플래그를 내려주거나, username으로 구분
    const isReviewByAdmin = review.username.toLowerCase().includes('admin'); 

    // review prop이 변경될 때마다 state 업데이트
    useEffect(() => {
        setCurrentReview(review);
        setLiked(review.likedByCurrentUser || false);
        setHelpfuled(review.helpfuledByCurrentUser || false);
    }, [review]);

    const isLongReview = currentReview.content?.length > 200;

    // --- 핸들러 함수들 ---
    const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);
    const handleToggleComments = () => setShowComments(!showComments);
    const handleExpandClick = () => setIsExpanded(!isExpanded);
    const handleEdit = () => { setIsEditing(true); setEditedContent(currentReview.content); setEditedRating(currentReview.rating); handleMenuClose(); };
    const handleCancelEdit = () => setIsEditing(false);
    const handleOpenDeleteDialog = () => { setOpenDeleteDialog(true); handleMenuClose(); };
    const handleCloseDeleteDialog = () => setOpenDeleteDialog(false);
    const handleOpenReportDialog = () => { setOpenReportDialog(true); handleMenuClose(); };
    const handleCloseReportDialog = () => { setOpenReportDialog(false); setReportReason('욕설/비방'); setCustomReportReason(''); };

    // 수정 저장 핸들러
    const handleSaveEdit = async () => {
        try {
            await reviewService.updateReview(currentReview.id, { content: editedContent, rating: editedRating }, token);
            onAction(); // 부모 컴포넌트에 액션 알림 (리스트 새로고침)
            setSnackbar({ open: true, message: '후기가 수정되었습니다.', severity: 'success' });
            setIsEditing(false);
        } catch (err) {
            setSnackbar({ open: true, message: '후기 수정에 실패했습니다.', severity: 'error' });
        }
    };

    // 삭제 핸들러
    const handleDelete = async () => {
        try {
            await reviewService.deleteReview(currentReview.id, token);
            setSnackbar({ open: true, message: '후기가 삭제되었습니다.', severity: 'success' });
            onAction();
        } catch (err) {
            setSnackbar({ open: true, message: '후기 삭제에 실패했습니다.', severity: 'error' });
        } finally {
            handleCloseDeleteDialog();
        }
    };
    
    // 좋아요 핸들러 (Optimistic Update 적용)
    const handleLike = async () => {
        if (!token || isLiking) return;
        setIsLiking(true);
        const originalLiked = liked;
        setLiked(!originalLiked); // UI 즉시 반영
        setCurrentReview(prev => ({ ...prev, likeCount: originalLiked ? prev.likeCount - 1 : prev.likeCount + 1 }));

        try {
            const response = await reviewService.likeReview(currentReview.id, token);
            setCurrentReview(response.data); // 서버 응답으로 최종 상태 동기화
            setLiked(response.data.likedByCurrentUser);
        } catch (err) {
            setSnackbar({ open: true, message: '오류가 발생했습니다.', severity: 'error' });
            setLiked(originalLiked); // 실패 시 원래대로 복구
            setCurrentReview(prev => ({ ...prev, likeCount: originalLiked ? prev.likeCount + 1 : prev.likeCount - 1 }));
        } finally {
            setIsLiking(false);
        }
    };
    
    // '도움이 돼요' 핸들러 (Optimistic Update 적용)
    const handleHelpful = async () => {
        if (!token || isHelpfuling) return;
        setIsHelpfuling(true);
        const originalHelpfuled = helpfuled;
        setHelpfuled(!originalHelpfuled);
        setCurrentReview(prev => ({ ...prev, helpfulCount: originalHelpfuled ? prev.helpfulCount - 1 : prev.helpfulCount + 1 }));

        try {
            const response = await reviewService.helpfulReview(currentReview.id, token);
            setCurrentReview(response.data);
            setHelpfuled(response.data.helpfuledByCurrentUser);
        } catch (err) {
            setSnackbar({ open: true, message: '오류가 발생했습니다.', severity: 'error' });
            setHelpfuled(originalHelpfuled);
            setCurrentReview(prev => ({ ...prev, helpfulCount: originalHelpfuled ? prev.helpfulCount + 1 : prev.helpfulCount - 1 }));
        } finally {
            setIsHelpfuling(false);
        }
    };

    // 신고 제출 핸들러
    const handleReportSubmit = async () => {
        try {
            // 기본 유효성 및 인증 확인
            if (!currentReview || !currentReview.id) {
                setSnackbar({ open: true, message: '신고할 리뷰 정보를 불러올 수 없습니다.', severity: 'error' });
                return;
            }
            if (!token) {
                setSnackbar({ open: true, message: '로그인이 필요합니다.', severity: 'warning' });
                return;
            }

            const finalReason = reportReason === '기타' ? customReportReason : reportReason;
            if (!finalReason || !finalReason.trim()) {
                setSnackbar({ open: true, message: '신고 사유를 입력해주세요.', severity: 'warning' });
                return;
            }

            // 서버 호출
            await reviewService.reportReview(currentReview.id, finalReason, token);
            setSnackbar({ open: true, message: '리뷰가 신고되었습니다. 검토 후 처리하겠습니다.', severity: 'success' });
        } catch (err) {
            // axios 에러일 경우 안전하게 메시지를 추출
            let msg = '신고 접수에 실패했습니다.';
            try {
                if (err && err.response && err.response.data) {
                    // 서버가 문자열을 보낼 수도, 객체를 보낼 수도 있음
                    msg = typeof err.response.data === 'string' ? err.response.data : (err.response.data.message || JSON.stringify(err.response.data));
                } else if (err && err.message) {
                    msg = err.message;
                }
            } catch (parseErr) {
                // 아무 것도 하지 말고 기본 메시지 사용
                console.error('Error parsing error response in handleReportSubmit:', parseErr);
            }

            console.error('reportReview failed:', err);
            setSnackbar({ open: true, message: msg, severity: 'error' });
        } finally {
            try {
                handleCloseReportDialog();
            } catch (e) {
                console.error('Error closing report dialog:', e);
            }
        }
    };
    
    return (
        <>
            {/* isReviewByAdmin 클래스 추가로 관리자 글 배경색 변경 */}
            <Card variant="outlined" sx={{ 
                transition: 'transform 0.2s, box-shadow 0.2s', 
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                bgcolor: isReviewByAdmin ? 'action.hover' : 'background.paper' 
            }}>
                <CardHeader
                    avatar={<Avatar sx={{ bgcolor: stringToColor(currentReview.username) }}>{currentReview.username.charAt(0)}</Avatar>}
                    action={(isOwner || isAdmin || (currentUser && !isOwner)) && 
                        <IconButton onClick={handleMenuOpen}><MoreVertIcon /></IconButton>
                    }
                    title={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography variant="body2" component="strong" sx={{ fontWeight: 'bold' }}>
                                {currentReview.username}
                            </Typography>
                            {/* 역할 배지 표시 */}
                            {isReviewByAdmin && <Chip icon={<AdminPanelSettingsIcon />} label="관리자" size="small" color="info" variant="outlined" />}
                            {isOwner && !isReviewByAdmin && <Chip icon={<AccountCircleIcon />} label="작성자" size="small" color="success" variant="outlined" />}
                            <Timestamp date={currentReview.createdAt} />
                        </Box>
                    }
                    subheader={<Rating value={currentReview.rating} readOnly size="small" />}
                />
                
                {isEditing ? (
                    // 수정 모드 UI
                    <CardContent sx={{ pt: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Rating value={editedRating} onChange={(e, newValue) => setEditedRating(newValue)} />
                        <TextField fullWidth multiline rows={4} value={editedContent} onChange={(e) => setEditedContent(e.target.value)} variant="outlined" />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button onClick={handleCancelEdit}>취소</Button>
                            <Button variant="contained" onClick={handleSaveEdit}>저장</Button>
                        </Box>
                    </CardContent>
                ) : (
                    // 일반 모드 UI
                    <CardContent sx={{ pt: 0 }}>
                        {isLongReview ? (
                            <>
                                <Collapse in={isExpanded} collapsedSize={100} timeout="auto">
                                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>{currentReview.content}</Typography>
                                </Collapse>
                                <Button size="small" onClick={handleExpandClick} sx={{ mt: 1 }}>{isExpanded ? '간략히' : '...더보기'}</Button>
                            </>
                        ) : (
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>{currentReview.content}</Typography>
                        )}
                    </CardContent>
                )}
                
                <CardActions disableSpacing>
                    {/* '도움이 돼요' 버튼 */}
                    <Tooltip title="도움이 돼요">
                        <IconButton component={motion.button} whileTap={{ scale: 1.2 }} onClick={handleHelpful} disabled={!token || isHelpfuling}>
                            {isHelpfuling ? <CircularProgress size={20} /> : (helpfuled ? <VerifiedUserIcon color="success" /> : <VerifiedUserOutlinedIcon />)}
                        </IconButton>
                    </Tooltip>
                    <Typography variant="body2" sx={{ mr: 1 }}>{currentReview.helpfulCount}</Typography>
                    
                    {/* '좋아요' 버튼 */}
                    <Tooltip title="좋아요">
                        <IconButton component={motion.button} whileTap={{ scale: 1.2 }} onClick={handleLike} disabled={!token || isLiking}>
                            {isLiking ? <CircularProgress size={20} /> : (liked ? <ThumbUpIcon color="primary" /> : <ThumbUpAltOutlinedIcon />)}
                        </IconButton>
                    </Tooltip>
                    <Typography variant="body2" sx={{ mr: 1 }}>{currentReview.likeCount}</Typography>
                    
                    {/* '댓글' 버튼 */}
                    <Tooltip title="댓글 보기">
                        <IconButton onClick={handleToggleComments}><ChatBubbleOutlineIcon /></IconButton>
                    </Tooltip>
                    <Typography variant="body2">{currentReview.commentCount}</Typography>
                </CardActions>

                <Collapse in={showComments} timeout="auto" unmountOnExit>
                    <CommentSection reviewId={currentReview.id} token={token} currentUser={currentUser} onCommentChange={(change) => setCurrentReview(prev => ({...prev, commentCount: prev.commentCount + change}))} />
                </Collapse>
            </Card>

            {/* 메뉴 (수정/삭제/신고) */}
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                {(isOwner || isAdmin) && <MenuItem onClick={handleEdit}>수정</MenuItem>}
                {(isOwner || isAdmin) && <MenuItem onClick={handleOpenDeleteDialog} sx={{ color: 'error.main' }}>삭제</MenuItem>}
                {currentUser && !isOwner && <MenuItem onClick={handleOpenReportDialog}>신고</MenuItem>}
            </Menu>

            {/* 삭제 확인 다이얼로그 */}
            <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}><DialogTitle>리뷰 삭제</DialogTitle><DialogContent><DialogContentText>정말로 이 리뷰를 삭제하시겠습니까?</DialogContentText></DialogContent><DialogActions><Button onClick={handleCloseDeleteDialog}>취소</Button><Button onClick={handleDelete} color="error">삭제</Button></DialogActions></Dialog>
            
            {/* 신고 다이얼로그 */}
            <Dialog open={openReportDialog} onClose={handleCloseReportDialog} fullWidth maxWidth="xs">
                <DialogTitle>리뷰 신고하기</DialogTitle>
                <DialogContent>
                    <FormControl component="fieldset" sx={{ mt: 2 }}>
                        <FormLabel component="legend">신고 사유를 선택해주세요.</FormLabel>
                        <RadioGroup value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                            <FormControlLabel value="욕설/비방" control={<Radio />} label="욕설/비방" />
                            <FormControlLabel value="스팸/홍보성" control={<Radio />} label="스팸/홍보성" />
                            <FormControlLabel value="불법 정보" control={<Radio />} label="불법 정보" />
                            <FormControlLabel value="개인정보 노출" control={<Radio />} label="개인정보 노출" />
                            <FormControlLabel value="기타" control={<Radio />} label="기타 (직접 입력)" />
                        </RadioGroup>
                    </FormControl>
                    {reportReason === '기타' && (
                        <TextField
                            margin="dense"
                            label="상세 사유"
                            type="text"
                            fullWidth
                            variant="outlined"
                            value={customReportReason}
                            onChange={(e) => setCustomReportReason(e.target.value)}
                            multiline
                            rows={3}
                            sx={{ mt: 1 }}
                        />
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseReportDialog}>취소</Button>
                    <Button onClick={handleReportSubmit} variant="contained" color="error">신고하기</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ReviewCard;