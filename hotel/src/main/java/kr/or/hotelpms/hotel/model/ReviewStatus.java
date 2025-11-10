package kr.or.hotelpms.hotel.model;

/**
 * 리뷰의 상태를 관리 (소프트 삭제용)
 * public으로 선언하여 다른 패키지(service, repository)에서 접근 가능
 */
public enum ReviewStatus {
    ACTIVE,
    DELETED_BY_USER,
    DELETED_BY_ADMIN
}