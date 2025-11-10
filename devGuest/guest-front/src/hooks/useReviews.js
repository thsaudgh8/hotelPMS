import { useState, useEffect, useCallback } from 'react';
import reviewService from '../services/reviewService';

export const useReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [sort, setSort] = useState('createdAt,desc');

    const fetchReviews = useCallback(async (pageNum, sortStr) => {
        setLoading(true);
        setError('');
        try {
            // [수정] 로컬 스토리지에서 토큰을 가져와 API 호출 시 함께 전달
            const token = localStorage.getItem('token');
            const response = await reviewService.getAllReviews(pageNum - 1, 10, sortStr, token);
            setReviews(response.data.content);
            setTotalPages(response.data.totalPages);
            setPage(response.data.number + 1);
        } catch (err) {
            setError('리뷰를 불러오는 데 실패했습니다.');
            console.error('Fetch reviews error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews(page, sort);
    }, [page, sort, fetchReviews]);

    return {
        reviews,
        loading,
        error,
        page,
        setPage,
        totalPages,
        sort,
        setSort,
        fetchReviews
    };
};