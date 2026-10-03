package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.Complaint;
import com.campuscare.modules.complaint.domain.ComplaintPriority;
import com.campuscare.modules.complaint.domain.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {

    Optional<Complaint> findByTicketId(String ticketId);

    boolean existsByTicketId(String ticketId);

    Page<Complaint> findByIdIn(List<Long> ids, Pageable pageable);

    @Query("SELECT c FROM Complaint c WHERE c.id IN :ids " +
           "AND (:status IS NULL OR c.status = :status) " +
           "AND (:categoryId IS NULL OR c.category.id = :categoryId) " +
           "ORDER BY c.createdAt DESC")
    Page<Complaint> findStudentComplaints(
            @Param("ids") List<Long> ids,
            @Param("status") ComplaintStatus status,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );

    @Query("SELECT c FROM Complaint c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:priority IS NULL OR c.priority = :priority) AND " +
           "(:categoryId IS NULL OR c.category.id = :categoryId) AND " +
           "(:departmentId IS NULL OR c.department.id = :departmentId) AND " +
           "(:assignedUserId IS NULL OR c.assignedTo.id = :assignedUserId) AND " +
           "(:isAnonymous IS NULL OR c.anonymous = :isAnonymous) AND " +
           "(:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(c.ticketId) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           " LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:fromDate IS NULL OR c.createdAt >= :fromDate) AND " +
           "(:toDate IS NULL OR c.createdAt <= :toDate)")
    Page<Complaint> findAdminFiltered(
            @Param("status") ComplaintStatus status,
            @Param("priority") ComplaintPriority priority,
            @Param("categoryId") Long categoryId,
            @Param("departmentId") Long departmentId,
            @Param("assignedUserId") Long assignedUserId,
            @Param("isAnonymous") Boolean isAnonymous,
            @Param("search") String search,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            Pageable pageable
    );

    // --- Analytics Aggregations ---
    long countByStatus(ComplaintStatus status);

    long countByAnonymous(boolean anonymous);

    long countByPriority(ComplaintPriority priority);

    @Query("SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.name")
    List<Object[]> countGroupedByCategory();

    @Query("SELECT COALESCE(c.department.name, 'Unassigned'), COUNT(c) FROM Complaint c GROUP BY c.department.name")
    List<Object[]> countGroupedByDepartment();

    @Query("SELECT c.status, COUNT(c) FROM Complaint c GROUP BY c.status")
    List<Object[]> countGroupedByStatus();

    @Query("SELECT c.priority, COUNT(c) FROM Complaint c GROUP BY c.priority")
    List<Object[]> countGroupedByPriority();

    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.reopenedCount > 0")
    long countReopenedComplaints();

    @Query("SELECT c FROM Complaint c WHERE c.assignedDepartment.id = :departmentId OR c.department.id = :departmentId")
    List<Complaint> findByDepartmentId(@Param("departmentId") Long departmentId);
}
