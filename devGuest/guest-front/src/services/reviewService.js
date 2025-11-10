import axios from 'axios';

const API_BASE_URL = 'https://devhotel-api.duckdns.org/api';

// 인증 헤더 생성 함수
const createAuthHeaders = (token) => ({
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
});

const reviewService = {
    // --- 리뷰 API ---
    getAllReviews: (page = 0, size = 10, sort = 'createdAt,desc', token) => {
        const config = token ? createAuthHeaders(token) : {};
        return axios.get(`${API_BASE_URL}/reviews?page=${page}&size=${size}&sort=${sort}`, config);
    },
    createReview: (reviewData, token) => axios.post(`${API_BASE_URL}/reviews`, reviewData, createAuthHeaders(token)),
    updateReview: (id, reviewData, token) => axios.put(`${API_BASE_URL}/reviews/${id}`, reviewData, createAuthHeaders(token)),
    deleteReview: (id, token) => axios.delete(`${API_BASE_URL}/reviews/${id}`, createAuthHeaders(token)),
    likeReview: (id, token) => axios.post(`${API_BASE_URL}/reviews/${id}/like`, {}, createAuthHeaders(token)),
    helpfulReview: (id, token) => axios.post(`${API_BASE_URL}/reviews/${id}/helpful`, {}, createAuthHeaders(token)),
    
    // --- 댓글 API ---
    getComments: (reviewId) => axios.get(`${API_BASE_URL}/comments/review/${reviewId}`),
    createComment: (reviewId, commentData, token) => axios.post(`${API_BASE_URL}/comments/review/${reviewId}`, commentData, createAuthHeaders(token)),
    deleteComment: (commentId, token) => axios.delete(`${API_BASE_URL}/comments/${commentId}`, createAuthHeaders(token)),

    // --- 신고 API ---
    reportReview: (reviewId, reason, token) => axios.post(`${API_BASE_URL}/reviews/${reviewId}/report`, { reason }, createAuthHeaders(token)),
    reportComment: (commentId, reason, token) => axios.post(`${API_BASE_URL}/comments/${commentId}/report`, { reason }, createAuthHeaders(token)),

    // --- 관리자 API (백엔드 연동을 위해 수정 및 추가) ---

    // [수정] 관리자용 신고 목록 조회 (검색/필터 기능 추가)
    getReports: (token, filters) => {
        const params = new URLSearchParams();
        if (filters.status && filters.status !== 'ALL') params.append('status', filters.status);
        if (filters.type && filters.type !== 'ALL') params.append('type', filters.type);
        if (filters.searchTerm) params.append('searchTerm', filters.searchTerm);
        
        return axios.get(`${API_BASE_URL}/admin/reports`, {
            headers: createAuthHeaders(token).headers,
            params: params
        });
    },
    
    // [신규] 신고 상태 일괄 업데이트
    updateReportStatusBulk: (ids, status, token) => {
        return axios.patch(`${API_BASE_URL}/admin/reports/status`, { ids, status }, createAuthHeaders(token));
    },

    // [신규] 신고된 콘텐츠 삭제
    deleteReportedContent: (reportId, token) => {
        return axios.delete(`${API_BASE_URL}/admin/reports/${reportId}/content`, createAuthHeaders(token));
    }
};

export default reviewService;