package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import mth.models.Tasks;

public interface TaskRepository extends JpaRepository<Tasks, Long>{

    List<Tasks> findByAssignedUserIdOrAssignedUserIgnoreCase(Long assignedUserId, String assignedUser);
}
