package kr.or.hotelpms.hotel.service;

import kr.or.hotelpms.hotel.model.Report;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

public class ReportSpecification {

    public static Specification<Report> withDynamicQuery(String status, String type, String searchTerm) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 1. 상태(status) 필터
            if (status != null && !status.equalsIgnoreCase("ALL")) {
                predicates.add(criteriaBuilder.equal(root.get("status"), Report.ReportStatus.valueOf(status)));
            }

            // 2. 유형(type) 필터
            if (type != null && !type.equalsIgnoreCase("ALL")) {
                if (type.equalsIgnoreCase("REVIEW")) {
                    predicates.add(criteriaBuilder.isNotNull(root.get("review")));
                } else if (type.equalsIgnoreCase("COMMENT")) {
                    predicates.add(criteriaBuilder.isNotNull(root.get("comment")));
                }
            }

            // 3. 검색어(searchTerm) 필터
            if (searchTerm != null && !searchTerm.trim().isEmpty()) {
                Predicate reasonPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("reason")), "%" + searchTerm.toLowerCase() + "%");
                Predicate reporterPredicate = criteriaBuilder.like(criteriaBuilder.lower(root.get("reporterUsername")), "%" + searchTerm.toLowerCase() + "%");
                predicates.add(criteriaBuilder.or(reasonPredicate, reporterPredicate));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}