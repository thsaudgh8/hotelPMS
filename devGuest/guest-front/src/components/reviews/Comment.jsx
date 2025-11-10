import React, { useState } from 'react';
import { Box, Avatar, Typography, Button, Collapse, IconButton, Menu, MenuItem, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, FormControl, RadioGroup, FormControlLabel, Radio, TextField } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CommentForm from './CommentForm';
import reviewService from '../../services/reviewService';
import Timestamp from './Timestamp';
import { useSnackbar } from '../../contexts/SnackbarContext'; // [추가]

const stringToColor = (s) => { let h = 0; for (let i = 0; i < s.length; i++)h = s.charCodeAt(i) + ((h << 5) - h); let c = '#'; for (let i = 0; i < 3; i++)c += ('00' + ((h >> (i * 8)) & 0xFF).toString(16)).slice(-2); return c; };

const Comment = ({ comment, reviewId, token, currentUser, onCommentDeleted, onReplyCreated }) => { // [수정] setSnackbar prop 제거
    const { setSnackbar } = useSnackbar(); // [추가]
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [openReportDialog, setOpenReportDialog] = useState(false);
    const [reportReason, setReportReason] = useState('욕설/비방');
    const [customReportReason, setCustomReportReason] = useState('');
    const isOwner = currentUser && currentUser.username === comment.username;

    const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);
    const handleOpenDeleteDialog = () => { setOpenDeleteDialog(true); handleMenuClose(); };
    const handleCloseDeleteDialog = () => setOpenDeleteDialog(false);

    const handleDelete = async () => {
        try {
            await reviewService.deleteComment(comment.id, token);
            setSnackbar({ open: true, message: '댓글이 삭제되었습니다.', severity: 'success' });
            if (onCommentDeleted) onCommentDeleted();
        } catch (err) {
            setSnackbar({ open: true, message: '댓글 삭제에 실패했습니다.', severity: 'error' });
        } finally {
            handleCloseDeleteDialog();
        }
    };

    const handleReplyCreated = () => { setShowReplyForm(false); if (onReplyCreated) onReplyCreated(); };

    return (
        <>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Avatar sx={{ bgcolor: stringToColor(comment.username || 'U'), width: 32, height: 32 }}>
                    {(comment.username || 'U').charAt(0)}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="body2" component="strong" sx={{ fontWeight: 'bold' }}>{comment.username}</Typography>
                            <Timestamp date={comment.createdAt} />
                        </Box>
                        {isOwner ? (
                            <IconButton size="small" onClick={handleMenuOpen}><MoreVertIcon fontSize="small" /></IconButton>
                        ) : (
                            // 댓글 작성자가 아닌 경우 신고 메뉴를 메뉴 버튼으로 노출
                            <IconButton size="small" onClick={handleMenuOpen}><MoreVertIcon fontSize="small" /></IconButton>
                        )}
                    </Box>
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', mt: 0.5 }}>{comment.content}</Typography>
                    {token && <Button size="small" onClick={() => setShowReplyForm(!showReplyForm)} sx={{ mt: 0.5, p: 0.2 }}>{showReplyForm ? '취소' : '답글'}</Button>}
                    
                    <Collapse in={showReplyForm}>
                        <CommentForm reviewId={reviewId} parentId={comment.id} token={token} onCommentCreated={handleReplyCreated} />
                    </Collapse>

                    {comment.children?.length > 0 && (
                        <Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid #eee' }}>
                            {comment.children.map((childComment) => (
                                <Comment key={childComment.id} comment={childComment} reviewId={reviewId} token={token} currentUser={currentUser} onCommentDeleted={onCommentDeleted} onReplyCreated={onReplyCreated} />
                            ))}
                        </Box>
                    )}
                </Box>
            </Box>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                {isOwner && <MenuItem onClick={handleOpenDeleteDialog} sx={{ color: 'error.main' }}>삭제</MenuItem>}
                {!isOwner && <MenuItem onClick={() => { setOpenReportDialog(true); handleMenuClose(); }}>신고</MenuItem>}
            </Menu>
            <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
                <DialogTitle>댓글 삭제</DialogTitle>
                <DialogContent><DialogContentText>정말로 이 댓글을 삭제하시겠습니까?</DialogContentText></DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDeleteDialog}>취소</Button>
                    <Button onClick={handleDelete} color="error">삭제</Button>
                </DialogActions>
            </Dialog>

            {/* 신고 다이얼로그 */}
            <Dialog open={openReportDialog} onClose={() => setOpenReportDialog(false)} fullWidth maxWidth="xs">
                <DialogTitle>댓글 신고하기</DialogTitle>
                <DialogContent>
                    <DialogContentText>신고 사유를 선택해주세요.</DialogContentText>
                    <Box sx={{ mt: 2 }}>
                        <FormControl component="fieldset">
                            <RadioGroup value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                                <FormControlLabel value="욕설/비방" control={<Radio />} label="욕설/비방" />
                                <FormControlLabel value="스팸/홍보성" control={<Radio />} label="스팸/홍보성" />
                                <FormControlLabel value="불법 정보" control={<Radio />} label="불법 정보" />
                                <FormControlLabel value="개인정보 노출" control={<Radio />} label="개인정보 노출" />
                                <FormControlLabel value="기타" control={<Radio />} label="기타 (직접 입력)" />
                            </RadioGroup>
                            {reportReason === '기타' && (
                                <TextField margin="dense" label="상세 사유" fullWidth multiline rows={3} value={customReportReason} onChange={(e) => setCustomReportReason(e.target.value)} sx={{ mt: 1 }} />
                            )}
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenReportDialog(false)}>취소</Button>
                    <Button onClick={async () => {
                        const finalReason = reportReason === '기타' ? customReportReason : reportReason;
                        if (!finalReason || !finalReason.trim()) { setSnackbar({ open: true, message: '신고 사유를 입력해주세요.', severity: 'warning' }); return; }
                        try {
                            await reviewService.reportComment(comment.id, finalReason, token);
                            setSnackbar({ open: true, message: '댓글이 신고되었습니다. 검토 후 처리하겠습니다.', severity: 'success' });
                        } catch (err) {
                            let msg = '신고 접수에 실패했습니다.';
                            try { if (err?.response?.data) msg = typeof err.response.data === 'string' ? err.response.data : (err.response.data.message || JSON.stringify(err.response.data)); else if (err?.message) msg = err.message; } catch (e) { console.error(e); }
                            setSnackbar({ open: true, message: msg, severity: 'error' });
                        } finally {
                            setOpenReportDialog(false);
                        }
                    }} color="error">신고하기</Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default Comment;